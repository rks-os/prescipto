#!/bin/bash

# Install Agora SDK in backend, admin frontend, and client frontend
echo "Installing Agora SDK..."

# Backend installation
cd C:\Users\mande\OneDrive\Desktop\prescripto-full-stack\backend
npm install agora-rtc-sdk

# Admin frontend installation
cd C:\Users\mande\OneDrive\Desktop\prescripto-full-stack\admin
npm install agora-rtc-sdk

# Client frontend installation
cd C:\Users\mande\OneDrive\Desktop\prescripto-full-stack\frontend
npm install agora-rtc-sdk

echo "Agora SDK installed successfully in all projects!"
