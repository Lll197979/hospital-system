#include "httplib.h"
#include "db.h"
#include "handlers.h"
#include <iostream>
#include <filesystem>

namespace fs = std::filesystem;

int main() {
    // Ensure data directory exists
    fs::create_directories("./data");

    // Open database (loads JSON files)
    Database db("./data");
    if (!db.open()) {
        std::cerr << "Failed to open database" << std::endl;
        return 1;
    }

    httplib::Server svr;

    // CORS preflight handler
    svr.Options(".*", [](const httplib::Request&, httplib::Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.set_header("Access-Control-Allow-Headers", "Content-Type, Authorization");
        res.status = 204;
    });

    // Auth routes
    svr.Post("/api/auth/register", [&](const httplib::Request& req, httplib::Response& res) {
        handle_register(req, res, db);
    });

    svr.Post("/api/auth/login", [&](const httplib::Request& req, httplib::Response& res) {
        handle_login(req, res, db);
    });

    svr.Post("/api/auth/logout", [&](const httplib::Request& req, httplib::Response& res) {
        handle_logout(req, res, db);
    });

    svr.Get("/api/auth/me", [&](const httplib::Request& req, httplib::Response& res) {
        handle_me(req, res, db);
    });

    std::cout << "=== Hospital Server ===" << std::endl;
    std::cout << "Listening on http://localhost:8080" << std::endl;
    std::cout << "Press Ctrl+C to stop" << std::endl;

    svr.listen("0.0.0.0", 8080);

    db.close();
    return 0;
}
