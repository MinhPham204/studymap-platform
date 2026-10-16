#!/bin/bash

# Script to commit and push all services with a default commit message
# Usage: ./push-all.sh ["your custom message"]
# Default commit message: "latest version"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the root directory where this script is located
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Commit message (use argument if provided, otherwise default)
COMMIT_MESSAGE="${1:-latest version}"

# List of service directories (each containing a git repo)
SERVICES=(
    "api-gateway"
    "hocuspocus-server"
    "memap-admin-frontend"
    "memap-frontend"
    "notification-serice"
    "payment-service"
    "profile-service"
    "roadmap-ai-service"
    "roadmap-service"
    "spring-boot-admin-server"
    "storage-service"
    "docs"
)

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Committing and pushing all services${NC}"
echo -e "${GREEN}  Message: \"$COMMIT_MESSAGE\"${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

for service in "${SERVICES[@]}"; do
    SERVICE_DIR="$ROOT_DIR/$service"
    
    if [ -d "$SERVICE_DIR/.git" ] || [ -f "$SERVICE_DIR/.git" ]; then
        echo -e "${YELLOW}Processing $service...${NC}"
        cd "$SERVICE_DIR"
        
        # Get current branch
        CURRENT_BRANCH=$(git branch --show-current)
        echo -e "  Branch: $CURRENT_BRANCH"
        
        # Check if there are changes to commit
        if git status --porcelain | grep -q .; then
            echo -e "  Changes detected, committing..."
            
            # Add all changes
            git add .
            
            # Commit with message
            if git commit -m "$COMMIT_MESSAGE"; then
                echo -e "  ✓ Committed successfully"
            else
                echo -e "${RED}  ✗ Failed to commit $service${NC}"
                echo ""
                continue
            fi
        else
            echo -e "  No changes to commit"
        fi
        
        # Push to remote
        if git push origin "$CURRENT_BRANCH"; then
            echo -e "${GREEN}  ✓ $service pushed successfully${NC}"
        else
            echo -e "${RED}  ✗ Failed to push $service${NC}"
        fi
        echo ""
    else
        echo -e "${RED}Skipping $service (not a git repository)${NC}"
        echo ""
    fi
done

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Push complete!${NC}"
echo -e "${GREEN}========================================${NC}"
