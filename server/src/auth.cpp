#include "auth.h"
#include <windows.h>
#include <bcrypt.h>
#include <vector>
#include <sstream>
#include <iomanip>

#pragma comment(lib, "bcrypt.lib")

namespace auth {

static std::string hex_encode(const unsigned char* data, size_t len) {
    std::ostringstream oss;
    oss << std::hex << std::setfill('0');
    for (size_t i = 0; i < len; i++) {
        oss << std::setw(2) << static_cast<int>(data[i]);
    }
    return oss.str();
}

static std::vector<unsigned char> hex_decode(const std::string& hex) {
    std::vector<unsigned char> result;
    for (size_t i = 0; i + 1 < hex.length(); i += 2) {
        unsigned int byte;
        std::stringstream ss;
        ss << std::hex << hex.substr(i, 2);
        ss >> byte;
        result.push_back(static_cast<unsigned char>(byte));
    }
    return result;
}

std::string generate_salt(size_t byte_length) {
    std::vector<unsigned char> buffer(byte_length);
    NTSTATUS status = BCryptGenRandom(nullptr, buffer.data(), static_cast<ULONG>(byte_length),
                                       BCRYPT_USE_SYSTEM_PREFERRED_RNG);
    if (status != 0) {
        // Fallback: simple random based on time
        LARGE_INTEGER counter;
        QueryPerformanceCounter(&counter);
        for (size_t i = 0; i < byte_length; i++) {
            buffer[i] = static_cast<unsigned char>((counter.QuadPart >> (i % 8) * 8) ^ (i * 2654435761ULL));
        }
    }
    return hex_encode(buffer.data(), byte_length);
}

std::string hash_password(const std::string& password, const std::string& salt) {
    std::vector<unsigned char> salt_bytes = hex_decode(salt);

    // Open algorithm provider for PBKDF2
    BCRYPT_ALG_HANDLE hAlg = nullptr;
    NTSTATUS status = BCryptOpenAlgorithmProvider(&hAlg, BCRYPT_SHA256_ALGORITHM, nullptr,
                                                   BCRYPT_ALG_HANDLE_HMAC_FLAG);
    if (status != 0) return "";

    unsigned char derived[32];
    status = BCryptDeriveKeyPBKDF2(hAlg,
        reinterpret_cast<BYTE*>(const_cast<char*>(password.data())), static_cast<ULONG>(password.size()),
        salt_bytes.data(), static_cast<ULONG>(salt_bytes.size()),
        100000, // iterations (OWASP 2023 recommendation)
        derived, sizeof(derived), 0);

    BCryptCloseAlgorithmProvider(hAlg, 0);

    if (status != 0) return "";
    return hex_encode(derived, sizeof(derived));
}

bool verify_password(const std::string& password, const std::string& salt,
                     const std::string& expected_hash) {
    std::string computed = hash_password(password, salt);
    if (computed.empty() || computed.length() != expected_hash.length()) return false;

    // Constant-time comparison
    int diff = 0;
    for (size_t i = 0; i < computed.length(); i++) {
        diff |= static_cast<int>(computed[i]) ^ static_cast<int>(expected_hash[i]);
    }
    return diff == 0;
}

std::string generate_token(size_t byte_length) {
    std::vector<unsigned char> buffer(byte_length);
    NTSTATUS status = BCryptGenRandom(nullptr, buffer.data(), static_cast<ULONG>(byte_length),
                                       BCRYPT_USE_SYSTEM_PREFERRED_RNG);
    if (status != 0) {
        LARGE_INTEGER counter;
        QueryPerformanceCounter(&counter);
        for (size_t i = 0; i < byte_length; i++) {
            buffer[i] = static_cast<unsigned char>((counter.QuadPart >> ((i % 8) * 8)) ^ (i * 2654435761ULL));
        }
    }
    return hex_encode(buffer.data(), byte_length);
}

} // namespace auth
