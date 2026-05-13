cmake_minimum_required(VERSION 3.14)
project(HospitalServer LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(MSVC)
  add_compile_options(/W3 /utf-8)
  add_definitions(-D_CRT_SECURE_NO_WARNINGS -DNOMINMAX -DWIN32_LEAN_AND_MEAN)
endif()

set(SOURCES
  src/main.cpp
  src/db.cpp
  src/auth.cpp
  src/handlers.cpp
)

include_directories(${CMAKE_SOURCE_DIR}/src ${CMAKE_SOURCE_DIR}/third_party)

add_executable(hospital_server ${SOURCES})

if(WIN32)
  target_link_libraries(hospital_server ws2_32 bcrypt)
endif()

# Enable MSVC parallel build
if(MSVC)
  target_compile_options(hospital_server PRIVATE /MP)
endif()
