


# --------- Production stage ----------
FROM node:20-alpine

WORKDIR /app

COPY package.json yarn.lock ./

# Install only production deps
RUN yarn install 

# Copy built files
COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]
