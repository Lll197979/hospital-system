#pragma once
#include <string>

namespace auth {

// Generate a cryptographically random salt (hex-encoded).
std::string generate_salt(size_t byte_length = 16);

// Hash password using PBKDF2-HMAC-SHA256 with the given salt.
// Returns hex-encoded hash.
std::string hash_password(const std::string& password, const std::string& salt);

// Verify a password against a stored salt+hash.
bool verify_password(const std::string& password, const std::string& salt,
                     const std::string& expected_hash);

// Generate a random session token (hex string).
std::string generate_token(size_t byte_length = 32);

} // namespace auth
