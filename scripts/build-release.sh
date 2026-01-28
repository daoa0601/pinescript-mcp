#!/bin/bash
# build-release.sh - Creates a release package for non-developer installation
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
VERSION=$(node -p "require('$PROJECT_DIR/package.json').version")
RELEASE_NAME="tradingview-pinescript-mcp-v${VERSION}"
BUILD_DIR="$PROJECT_DIR/release-build"
RELEASE_DIR="$BUILD_DIR/$RELEASE_NAME"

echo "Building release package v${VERSION}..."

# Clean previous build
rm -rf "$BUILD_DIR"
mkdir -p "$RELEASE_DIR"

# Step 1: Build TypeScript
echo "Compiling TypeScript..."
cd "$PROJECT_DIR"
npm run build

# Step 2: Copy essential files
echo "Copying files..."

# Core runtime
cp -r "$PROJECT_DIR/dist" "$RELEASE_DIR/"
cp "$PROJECT_DIR/package.json" "$RELEASE_DIR/"
cp "$PROJECT_DIR/package-lock.json" "$RELEASE_DIR/" 2>/dev/null || true

# Templates
cp -r "$PROJECT_DIR/src/templates" "$RELEASE_DIR/"

# Setup scripts
cp "$PROJECT_DIR/setup-mac.sh" "$RELEASE_DIR/"
cp "$PROJECT_DIR/setup-windows.bat" "$RELEASE_DIR/"

# Documentation
cp "$PROJECT_DIR/README-USERS.md" "$RELEASE_DIR/"
cp "$PROJECT_DIR/README.md" "$RELEASE_DIR/"
cp "$PROJECT_DIR/LICENSE" "$RELEASE_DIR/" 2>/dev/null || echo "MIT" > "$RELEASE_DIR/LICENSE"

# Step 3: Install production dependencies only
echo "Installing production dependencies..."
cd "$RELEASE_DIR"
npm install --omit=dev --ignore-scripts

# Step 4: Create the zip archive
echo "Creating zip archive..."
cd "$BUILD_DIR"
zip -r "${RELEASE_NAME}.zip" "$RELEASE_NAME" -x "*.DS_Store" -x "*__MACOSX*"

# Move zip to project root
mv "${RELEASE_NAME}.zip" "$PROJECT_DIR/"

# Cleanup
rm -rf "$BUILD_DIR"

echo ""
echo "Release package created: ${RELEASE_NAME}.zip"
echo ""
echo "Contents:"
unzip -l "$PROJECT_DIR/${RELEASE_NAME}.zip" | head -20
echo "..."
echo ""
echo "Total size: $(du -h "$PROJECT_DIR/${RELEASE_NAME}.zip" | cut -f1)"
