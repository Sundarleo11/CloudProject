FROM node:20.18.0-alpine AS build
WORKDIR /app
COPY Angular/package.json Angular/package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY Angular/ ./
RUN npm run build -- --prod

FROM nginx:1.27-alpine
COPY Angular/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/policy-app/ /usr/share/nginx/html/
EXPOSE 80
