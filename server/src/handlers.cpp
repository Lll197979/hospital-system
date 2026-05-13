#include "handlers.h"
#include "auth.h"

static const std::vector<std::string> VALID_ROLES = {
    "patient", "doctor", "nurse", "pharmacist", "insurance", "admin"
};

void set_common_headers(httplib::Response& res) {
    res.set_header("Access-Control-Allow-Origin", "*");
    res.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.set_header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.set_header("Content-Type", "application/json; charset=utf-8");
}

void send_error(httplib::Response& res, int code, const std::string& message) {
    set_common_headers(res);
    res.status = code;
    nlohmann::json j;
    j["code"] = code;
    j["message"] = message;
    res.set_content(j.dump(), "application/json; charset=utf-8");
}

void send_json(httplib::Response& res, int code, const nlohmann::json& data) {
    set_common_headers(res);
    res.status = code;
    nlohmann::json j = data;
    j["code"] = code;
    res.set_content(j.dump(), "application/json; charset=utf-8");
}

std::string extract_token(const httplib::Request& req) {
    auto it = req.headers.find("Authorization");
    if (it == req.headers.end()) return "";
    const std::string& header = it->second;
    const std::string prefix = "Bearer ";
    if (header.length() > prefix.length() &&
        header.compare(0, prefix.length(), prefix) == 0) {
        return header.substr(prefix.length());
    }
    return "";
}

nlohmann::json get_menus_for_role(const std::string& role) {
    static const std::map<std::string, nlohmann::json> roleMenus = {
        {"patient", {
            {{"path", "/appointments"}, {"name", "预约挂号"}, {"icon", "Calendar"}},
            {{"path", "/emr"}, {"name", "我的病历"}, {"icon", "Document"}},
            {{"path", "/billing"}, {"name", "在线缴费"}, {"icon", "Wallet"}},
        }},
        {"doctor", {
            {{"path", "/doctor/visit"}, {"name", "接诊列表"}, {"icon", "UserFilled"}},
            {{"path", "/doctor/prescription"}, {"name", "处方开具"}, {"icon", "Edit"}},
            {{"path", "/doctor/exam"}, {"name", "检验检查开单"}, {"icon", "FirstAidKit"}},
            {{"path", "/emr"}, {"name", "病历调阅"}, {"icon", "Document"}},
            {{"path", "/dashboard"}, {"name", "运营指标"}, {"icon", "DataLine"}},
        }},
        {"nurse", {
            {{"path", "/nurse/execution"}, {"name", "医嘱执行"}, {"icon", "Checked"}},
            {{"path", "/nurse/rounds"}, {"name", "护理记录"}, {"icon", "Notebook"}},
            {{"path", "/nurse/incident"}, {"name", "不良事件"}, {"icon", "WarningFilled"}},
        }},
        {"pharmacist", {
            {{"path", "/pharmacy/audit"}, {"name", "处方审核"}, {"icon", "Search"}},
            {{"path", "/pharmacy/dispense"}, {"name", "药品配发"}, {"icon", "Present"}},
            {{"path", "/pharmacy/inventory"}, {"name", "库存管理"}, {"icon", "Box"}},
        }},
        {"insurance", {
            {{"path", "/insurance/upload"}, {"name", "费用上传"}, {"icon", "Upload"}},
            {{"path", "/insurance/audit"}, {"name", "医保审核"}, {"icon", "Checked"}},
            {{"path", "/insurance/settlement"}, {"name", "结算报表"}, {"icon", "DataAnalysis"}},
            {{"path", "/billing/receipt"}, {"name", "电子票据"}, {"icon", "Tickets"}},
        }},
        {"admin", {
            {{"path", "/dashboard"}, {"name", "运营仪表盘"}, {"icon", "DataLine"}},
            {{"path", "/admin/roles"}, {"name", "权限管理"}, {"icon", "Setting"}},
            {{"path", "/admin/audit"}, {"name", "审计日志"}, {"icon", "DocumentChecked"}},
            {{"path", "/appointments"}, {"name", "预约管理"}, {"icon", "Calendar"}},
            {{"path", "/pharmacy/inventory"}, {"name", "库存管理"}, {"icon", "Box"}},
        }},
    };

    auto it = roleMenus.find(role);
    if (it != roleMenus.end()) return it->second;
    return nlohmann::json::array();
}

static bool is_valid_role(const std::string& role) {
    for (const auto& r : VALID_ROLES) {
        if (r == role) return true;
    }
    return false;
}

void handle_register(const httplib::Request& req, httplib::Response& res, Database& db) {
    set_common_headers(res);

    nlohmann::json body;
    try {
        body = nlohmann::json::parse(req.body);
    } catch (...) {
        send_error(res, 400, "无效的JSON请求");
        return;
    }

    std::string username = body.value("username", "");
    std::string password = body.value("password", "");
    std::string role = body.value("role", "");

    if (username.empty()) {
        send_error(res, 400, "用户名不能为空");
        return;
    }
    if (password.length() < 4) {
        send_error(res, 400, "密码不能少于4个字符");
        return;
    }
    if (!is_valid_role(role)) {
        send_error(res, 400, "无效的角色");
        return;
    }

    // Check duplicate username
    auto existing = db.find_user_by_username(username);
    if (existing.has_value()) {
        send_error(res, 400, "用户名已存在");
        return;
    }

    std::string salt = auth::generate_salt();
    std::string hash = auth::hash_password(password, salt);
    if (hash.empty()) {
        send_error(res, 500, "服务器内部错误");
        return;
    }

    bool ok = db.insert_user(username, hash, salt, role);
    if (!ok) {
        send_error(res, 400, "用户名已存在");
        return;
    }

    nlohmann::json data;
    data["message"] = "注册成功";
    send_json(res, 200, data);
}

void handle_login(const httplib::Request& req, httplib::Response& res, Database& db) {
    set_common_headers(res);

    nlohmann::json body;
    try {
        body = nlohmann::json::parse(req.body);
    } catch (...) {
        send_error(res, 400, "无效的JSON请求");
        return;
    }

    std::string username = body.value("username", "");
    std::string password = body.value("password", "");

    if (username.empty() || password.empty()) {
        send_error(res, 401, "用户名或密码错误");
        return;
    }

    auto user = db.find_user_by_username(username);
    if (!user.has_value()) {
        send_error(res, 401, "用户名或密码错误");
        return;
    }

    if (!auth::verify_password(password, user->salt, user->password_hash)) {
        send_error(res, 401, "用户名或密码错误");
        return;
    }

    std::string token = auth::generate_token();
    db.insert_session(user->id, token);

    nlohmann::json data;
    data["token"] = token;
    data["role"] = user->role;
    data["userName"] = user->username;
    data["menus"] = get_menus_for_role(user->role);
    send_json(res, 200, data);
}

void handle_logout(const httplib::Request& req, httplib::Response& res, Database& db) {
    set_common_headers(res);

    std::string token = extract_token(req);
    if (token.empty()) {
        send_error(res, 401, "未提供认证令牌");
        return;
    }

    db.delete_session(token);

    nlohmann::json data;
    data["message"] = "已退出";
    send_json(res, 200, data);
}

void handle_me(const httplib::Request& req, httplib::Response& res, Database& db) {
    set_common_headers(res);

    std::string token = extract_token(req);
    if (token.empty()) {
        send_error(res, 401, "未提供认证令牌");
        return;
    }

    auto session = db.find_session_by_token(token);
    if (!session.has_value()) {
        send_error(res, 401, "令牌无效或已过期");
        return;
    }

    auto user = db.find_user_by_id(session->user_id);
    if (!user.has_value()) {
        send_error(res, 401, "用户不存在");
        return;
    }

    nlohmann::json data;
    data["role"] = user->role;
    data["userName"] = user->username;
    data["menus"] = get_menus_for_role(user->role);
    send_json(res, 200, data);
}
