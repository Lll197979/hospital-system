#pragma once
#include <string>
#include <vector>
#include <optional>
#include <mutex>
#include "json.hpp"

struct UserRecord {
    int id;
    std::string username;
    std::string password_hash;
    std::string salt;
    std::string role;
    std::string created_at;
};

struct SessionRecord {
    int id;
    int user_id;
    std::string token;
    std::string created_at;
    std::string expires_at;
};

class Database {
public:
    explicit Database(const std::string& data_dir);
    bool open();
    void close();

    // Users
    bool insert_user(const std::string& username, const std::string& password_hash,
                     const std::string& salt, const std::string& role);
    std::optional<UserRecord> find_user_by_username(const std::string& username);
    std::optional<UserRecord> find_user_by_id(int id);

    // Sessions
    bool insert_session(int user_id, const std::string& token, int expire_hours = 24);
    std::optional<SessionRecord> find_session_by_token(const std::string& token);
    bool delete_session(const std::string& token);
    void cleanup_expired_sessions();

private:
    void load_users();
    void save_users();
    void load_sessions();
    void save_sessions();
    int next_user_id();
    int next_session_id();
    std::string now_str();
    std::string expire_str(int hours);

    std::string data_dir_;
    std::vector<UserRecord> users_;
    std::vector<SessionRecord> sessions_;
    std::mutex mutex_;
    bool loaded_ = false;
};
