PYTHON ?= python
.PHONY: build test
build:
	cd api && go build -o ../.dist/kirimcerdas-api ./...
	cargo build --offline --manifest-path optimizer/Cargo.toml
	$(PYTHON) -m compileall -q analytics
	node --check web/app.mjs
test:
	cd api && go test ./...
	cargo test --all-targets --offline --manifest-path optimizer/Cargo.toml
	$(PYTHON) -m unittest discover -s analytics
	node --test web/test.mjs
	$(PYTHON) db/test_migrations.py
	$(PYTHON) db/test_e2e.py
