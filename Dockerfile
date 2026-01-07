# 使用Nginx稳定版作为基础镜像
FROM nginx:stable-alpine

# 删除默认的Nginx配置文件
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 复制Vue打包文件到Nginx的静态文件目录
COPY dist/ /usr/share/nginx/html

# 暴露80端口
EXPOSE 80

# 启动Nginx
CMD ["nginx", "-g", "daemon off;"]