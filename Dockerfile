# SIBEC LMS — static site served by nginx
# Build:  docker build -t sibec-lms .
# Run:    docker run -d -p 8080:80 --name sibec-lms sibec-lms
FROM nginx:1.27-alpine

# Drop the default site config and add ours
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/sibec-lms.conf

# Copy the static site
COPY . /usr/share/nginx/html

# Strip files we don't want shipped in the image
RUN rm -f /usr/share/nginx/html/Dockerfile \
          /usr/share/nginx/html/docker-compose.yml \
          /usr/share/nginx/html/nginx.conf \
          /usr/share/nginx/html/.dockerignore \
          /usr/share/nginx/html/README.md

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost/ > /dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
