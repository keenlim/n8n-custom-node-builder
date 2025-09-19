# Pin to the n8n version you actually run (see available tags on Docker Hub)
# https://hub.docker.com/r/n8nio/n8n/tags
FROM n8nio/n8n:1.112.2

# Become root to create folders and set ownership
USER root

RUN corepack enable && corepack prepare pnpm@latest --activate

# The place n8n scans for custom nodes by default is the starter user's ~/.n8n/custom
# We'll create the folders and copy our compiled node in.
RUN mkdir -p /home/node/.n8n/custom/nodes \
             /home/node/.n8n/custom/credentials

# Copy the compiled artifacts from your project
# (make sure `dist/nodes` and `dist/credentials` exist before building)
COPY custom-nodes/*/nodes        /home/node/.n8n/custom/nodes
COPY custom-nodes/*/credentials  /home/node/.n8n/custom/credentials

# Ensure the non-root 'node' user can read them
RUN chown -R node:node /home/node/.n8n

USER node 
WORKDIR /home/node/.n8n/custom/nodes

RUN set -eux; \
    for dir in */; do \
        [ -d "$dir" ] || continue; \
        cd "$dir"; \
        if [ -f pnpm-lock.yaml ] && [ -f package.json ]; then \
            pnpm install --prod --no-frozen-lockfile; \
        elif [-f package-lock.json]; then \
            npm ci --omit=dev --no-audit --no-fund; \
        else \
            npm install --omit=dev --no-audit --no-fund; \
        fi; \
        cd ..; \
    done

