@echo off
rem Needs Blood 0.0.30 on your PATH, plus a clang and wasm-ld.
rem If they are not on your PATH, set BLOOD_CC and BLOOD_WASM_LD to their full paths first.
cd /d "%~dp0"
blood check && blood build heart --target wasm32-unknown-unknown --emit cdylib -o heart.wasm && copy /y heart.blood heart.blood.txt >nul
