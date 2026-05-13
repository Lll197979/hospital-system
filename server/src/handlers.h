#pragma once
#include "httplib.h"
#include "db.h"

void handle_register(const httplib::Request& req, httplib::Response& res, Database& db);
void handle_login(const httplib::Request& req, httplib::Response& res, Database& db);
void handle_logout(const httplib::Request& req, httplib::Response& res, Database& db);
void handle_me(const httplib::Request& req, httplib::Response& res, Database& db);

// Helper: extract Bearer token from Authorization header
std::string extract_token(const httplib::Request& req);

// Helper: get role-specific menus (returns nlohmann::json array)
nlohmann::json get_menus_for_role(const std::string& role);

// Helper: set CORS + JSON content-type headers on response
void set_common_headers(httplib::Response& res);

// Helper: send JSON error response
void send_error(httplib::Response& res, int code, const std::string& message);

// Helper: send JSON success response
void send_json(httplib::Response& res, int code, const nlohmann::json& data);
