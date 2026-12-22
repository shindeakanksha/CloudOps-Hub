#!/bin/bash
# Runs once, as root, the first time the server boots.
set -euxo pipefail
export DEBIAN_FRONTEND=noninteractive

# 2 GB swap (the t3.micro only has 1 GB of RAM)
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

apt-get update
apt-get install -y ca-certificates curl git unzip

# Docker (official repository) and the Compose plugin
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
usermod -aG docker ubuntu

# AWS CLI v2 (used to log in to ECR)
curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o /tmp/awscliv2.zip
unzip -q /tmp/awscliv2.zip -d /tmp
/tmp/aws/install

# The project code. The server only pulls code, it never edits it.
install -d -o ubuntu -g ubuntu /opt/cloudops-hub
sudo -u ubuntu git clone --branch develop https://github.com/shindeakanksha/CloudOps-Hub.git /opt/cloudops-hub

# Marker file: lets us check that the script finished
touch /var/lib/cloudops-bootstrap-done