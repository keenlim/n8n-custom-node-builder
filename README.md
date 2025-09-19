To build your own nodes and install them in the n8n instance without publishing these nodes on npm. Useful for nodes that one create for internal use. 

## Build Custom Nodes 
- n8n tutorial to [Build a node](https://docs.n8n.io/integrations/creating-nodes/build/)

## To test if the Custom Nodes works **locally**:
Once you build the custom node, we want to test if the Nodes actually works

- Install n8n using npm:
```
npm install n8n -g
```

- When you are ready to test the node, publish it locally 
```
# In specific node directory
npm run build
npm link
```

- Install the node into your local n8n instance
a. For first time installation, we need to create the `custom` folder
```
mkdir -p ~/.n8n/custom
cd ~/.n8n/custom
npm init -y # To create a package.json
```

b. From inside `~/.n8n/custom` local instance 
```
npm link <your-package-name>
```

- To start n8n locally 
```
n8n start
```

## To deploy your node in a Docker n8n instance 
- On agentdev repo, set up a folder called `custom-nodes`

- Create a Dockerfile and paste the code from [this Dockerfile](https://github.com/n8n-io/n8n/blob/master/docker/images/n8n/Dockerfile)

- Compile your custom node code
```
npm run build
```

- Rename the dist folder with the node name and manually move the `package.json` or `pnpm-lock.yaml` or/and `package-lock.json` file into the node folder inside the specific dist folder 

- Copy the above folder into the `custom-nodes` folder 

- Add the Dockerfile code into the Dockerfile 
```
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
```

- Once done, build the Dockerfile

Example: 
```
docker build -t n8n-with-private-nodes .
```

- Once build succeed, then run the Dockerfile

Example:
```
docker run -p 5678:5678 \               
  -v n8n_data:/data \
  --name n8n \
  n8n-with-private-nodes
```

Test your Custom nodes from Docker Container!!! 

# n8n-custom-node-builder
