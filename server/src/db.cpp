#include "db.h"
#include <fstream>
#include <chrono>
#include <iomanip>
#include <sstream>

namespace fs = std;

Database::Database(const std::string& data_dir) : data_dir_(data_dir) {}

bool Database::open() {
    std::lock_guard<std::mutex> lock(mutex_);
    load_users();
    load_sessions();
    cleanup_expired_sessions();
    loaded_ = true;
    return true;
}

void Database::close() { /* no-op */ }

// ===== Users =====

void Database::load_users() {
    users_.clear();
    std::ifstream in(data_dir_ + "/users.json");
    if (!in.is_open()) return;
    try {
        nlohmann::json j;
        in >> j;
        if (j.is_array()) {
            for (const auto& item : j) {
                UserRecord r;
                r.id = item.value("id", 0);
                r.username = item.value("username", "");
                r.password_hash = item.value("password_hash", "");
                r.salt = item.value("salt", "");
                r.role = item.value("role", "");
                r.created_at = item.value("created_at", "");
                users_.push_back(r);
            }
        }
    } catch (...) {
        users_.clear();
    }
}

void Database::save_users() {
    nlohmann::json j = nlohmann::json::array();
    for (const auto& u : users_) {
        nlohmann::json item;
        item["id"] = u.id;
        item["username"] = u.username;
        item["password_hash"] = u.password_hash;
        item["salt"] = u.salt;
        item["role"] = u.role;
        item["created_at"] = u.created_at;
        j.push_back(item);
    }
    std::ofstream out(data_dir_ + "/users.json");
    if (out.is_open()) out << j.dump(2);
}

int Database::next_user_id() {
    int max_id = 0;
    for (const auto& u : users_) max_id = std::max(max_id, u.id);
    return max_id + 1;
}

bool Database::insert_user(const std::string& username, const std::string& password_hash,
                           const std::string& salt, const std::string& role) {
    std::lock_guard<std::mutex> lock(mutex_);
    // Check duplicate
    for (const auto& u : users_) {
        if (u.username == username) return false;
    }
    UserRecord r;
    r.id = next_user_id();
    r.username = username;
    r.password_hash = password_hash;
    r.salt = salt;
    r.role = role;
    r.created_at = now_str();
    users_.push_back(r);
    save_users();
    return true;
}

std::optional<UserRecord> Database::find_user_by_username(const std::string& username) {
    std::lock_guard<std::mutex> lock(mutex_);
    for (const auto& u : users_) {
        if (u.username == username) return u;
    }
    return std::nullopt;
}

std::optional<UserRecord> Database::find_user_by_id(int id) {
    std::lock_guard<std::mutex> lock(mutex_);
    for (const auto& u : users_) {
        if (u.id == id) return u;
    }
    return std::nullopt;
}

// ===== Sessions =====

void Database::load_sessions() {
    sessions_.clear();
    std::ifstream in(data_dir_ + "/sessions.json");
    if (!in.is_open()) return;
    try {
        nlohmann::json j;
        in >> j;
        if (j.is_array()) {
            for (const auto& item : j) {
                SessionRecord r;
                r.id = item.value("id", 0);
                r.user_id = item.value("user_id", 0);
                r.token = item.value("token", "");
                r.created_at = item.value("created_at", "");
                r.expires_at = item.value("expires_at", "");
                sessions_.push_back(r);
            }
        }
    } catch (...) {
        sessions_.clear();
    }
}

void Database::save_sessions() {
    nlohmann::json j = nlohmann::json::array();
    for (const auto& s : sessions_) {
        nlohmann::json item;
        item["id"] = s.id;
        item["user_id"] = s.user_id;
        item["token"] = s.token;
        item["created_at"] = s.created_at;
        item["expires_at"] = s.expires_at;
        j.push_back(item);
    }
    std::ofstream out(data_dir_ + "/sessions.json");
    if (out.is_open()) out << j.dump(2);
}

int Database::next_session_id() {
    int max_id = 0;
    for (const auto& s : sessions_) max_id = std::max(max_id, s.id);
    return max_id + 1;
}

bool Database::insert_session(int user_id, const std::string& token, int expire_hours) {
    std::lock_guard<std::mutex> lock(mutex_);
    SessionRecord s;
    s.id = next_session_id();
    s.user_id = user_id;
    s.token = token;
    s.created_at = now_str();
    s.expires_at = expire_str(expire_hours);
    sessions_.push_back(s);
    save_sessions();
    return true;
}

std::optional<SessionRecord> Database::find_session_by_token(const std::string& token) {
    std::lock_guard<std::mutex> lock(mutex_);
    std::string now = now_str();
    for (const auto& s : sessions_) {
        if (s.token == token) {
            if (s.expires_at > now) return s;
            return std::nullopt; // expired
        }
    }
    return std::nullopt;
}

bool Database::delete_session(const std::string& token) {
    std::lock_guard<std::mutex> lock(mutex_);
    auto it = std::remove_if(sessions_.begin(), sessions_.end(),
        [&](const SessionRecord& s) { return s.token == token; });
    if (it != sessions_.end()) {
        sessions_.erase(it, sessions_.end());
        save_sessions();
        return true;
    }
    return false;
}

void Database::cleanup_expired_sessions() {
    std::string now = now_str();
    auto it = std::remove_if(sessions_.begin(), sessions_.end(),
        [&](const SessionRecord& s) { return s.expires_at <= now; });
    if (it != sessions_.end()) {
        sessions_.erase(it, sessions_.end());
        save_sessions();
    }
}

// ===== Helpers =====

std::string Database::now_str() {
    auto now = std::chrono::system_clock::now();
    auto t = std::chrono::system_clock::to_time_t(now);
    std::tm tm_buf;
    localtime_s(&tm_buf, &t);
    std::ostringstream oss;
    oss << std::put_time(&tm_buf, "%Y-%m-%d %H:%M:%S");
    return oss.str();
}

std::string Database::expire_str(int hours) {
    auto now = std::chrono::system_clock::now();
    auto exp = now + std::chrono::hours(hours);
    auto t = std::chrono::system_clock::to_time_t(exp);
    std::tm tm_buf;
    localtime_s(&tm_buf, &t);
    std::ostringstream oss;
    oss << std::put_time(&tm_buf, "%Y-%m-%d %H:%M:%S");
    return oss.str();
}
