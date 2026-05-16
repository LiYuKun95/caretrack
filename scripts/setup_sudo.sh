#!/bin/bash
echo 'xsb654321' | sudo -S bash -c 'echo "xsb-user ALL=(ALL) NOPASSWD: /usr/bin/docker, /usr/bin/docker-compose, /usr/bin/docker compose" >> /etc/sudoers.d/docker && chmod 440 /etc/sudoers.d/docker'
echo "Sudo 配置完成"
sudo -n docker ps
