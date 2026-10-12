#!/bin/bash

# Script to pull code for all services in the current branch
# Usage: ./pull-all.sh

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the root directory where this script is located
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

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
echo -e "${GREEN}  Pulling all services${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

for service in "${SERVICES[@]}"; do
    SERVICE_DIR="$ROOT_DIR/$service"
    
    if [ -d "$SERVICE_DIR/.git" ] || [ -f "$SERVICE_DIR/.git" ]; then
        echo -e "${YELLOW}Pulling $service...${NC}"
        cd "$SERVICE_DIR"
        
        # Get current branch
        CURRENT_BRANCH=$(git branch --show-current)
        echo -e "  Branch: $CURRENT_BRANCH"
        
        # Pull latest changes
        if git pull origin "$CURRENT_BRANCH"; then
            echo -e "${GREEN}  ✓ $service pulled successfully${NC}"
        else
            echo -e "${RED}  ✗ Failed to pull $service${NC}"
        fi
        echo ""
    else
        echo -e "${RED}Skipping $service (not a git repository)${NC}"
        echo ""
    fi
done

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Pull complete!${NC}"
echo -e "${GREEN}========================================${NC}"
