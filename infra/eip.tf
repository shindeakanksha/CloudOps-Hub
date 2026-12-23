resource "aws_eip" "server" {
  domain = "vpc"

  tags = {
    Name = "${var.name}-server-eip"
  }
}

resource "aws_eip_association" "server" {
  instance_id   = aws_instance.server.id
  allocation_id = aws_eip.server.id
}