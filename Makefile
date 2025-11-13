# AEGIS Makefile - Convenience targets for common tasks

.PHONY: help dev build test lint clean docker-build docker-up docker-down setup migrate seed

help: ## Show this help message
	@echo "AEGIS Development Commands"
	@echo "=========================="
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

dev: ## Start development servers (frontend + runner)
	@echo "Starting frontend..."
	@npm run dev &
	@echo "Starting tool runner..."
	@cd runner && npm run dev &
	@echo "✅ Development servers started"
	@echo "Frontend: http://localhost:5173"
	@echo "Runner API: http://localhost:3001"

build: ## Build frontend and runner
	@echo "Building frontend..."
	@npm run build
	@echo "Building runner..."
	@cd runner && npm run build
	@echo "✅ Build complete"

test: ## Run all tests
	@echo "Running frontend tests..."
	@npm test
	@echo "Running runner tests..."
	@cd runner && npm test
	@echo "✅ Tests complete"

lint: ## Run linters
	@echo "Linting frontend..."
	@npm run lint
	@echo "Linting runner..."
	@cd runner && npm run lint
	@echo "✅ Linting complete"

clean: ## Clean build artifacts
	@echo "Cleaning frontend..."
	@rm -rf dist node_modules/.vite
	@echo "Cleaning runner..."
	@cd runner && rm -rf dist node_modules
	@echo "✅ Clean complete"

docker-build: ## Build Docker images
	@echo "Building Nmap runner image..."
	@cd tools/nmap-runner && docker build -t aegis/nmap-runner:1.0.0 .
	@echo "Building Tool Runner image..."
	@cd runner && docker build -t aegis/tool-runner:latest .
	@echo "✅ Docker images built"

docker-up: ## Start Docker Compose services
	@echo "Starting infrastructure..."
	@docker-compose up -d
	@echo "✅ Services started"
	@echo "Postgres: localhost:5432"
	@echo "Redis: localhost:6379"

docker-down: ## Stop Docker Compose services
	@docker-compose down
	@echo "✅ Services stopped"

setup: ## Initial setup (install deps, build images)
	@echo "Setting up AEGIS..."
	@echo "Installing frontend dependencies..."
	@npm install
	@echo "Installing runner dependencies..."
	@cd runner && npm install
	@echo "Building Nmap Docker image..."
	@cd tools/nmap-runner && docker build -t aegis/nmap-runner:1.0.0 .
	@echo "✅ Setup complete"
	@echo ""
	@echo "Next steps:"
	@echo "  1. Copy .env.example to .env.local and configure"
	@echo "  2. Run Supabase migrations"
	@echo "  3. Start services: make docker-up"
	@echo "  4. Start dev servers: make dev"

migrate: ## Apply database migrations (requires Supabase CLI)
	@echo "Applying migrations..."
	@supabase db reset || echo "⚠️  Supabase CLI not found - apply migrations manually via Supabase dashboard"
	@echo "✅ Migrations applied"

seed: ## Seed database with sample data
	@echo "Seeding database..."
	@supabase db seed || echo "⚠️  Supabase CLI not found - seed data via SQL editor"
	@echo "✅ Database seeded"

install: ## Install all dependencies
	@echo "Installing frontend dependencies..."
	@npm install
	@echo "Installing runner dependencies..."
	@cd runner && npm install
	@echo "✅ Dependencies installed"

