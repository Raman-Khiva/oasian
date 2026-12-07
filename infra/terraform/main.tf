
terraform{
    required_providers{
        aws = {
            source = "hashicorp/aws"
            version = "~> 6.0"
        }
    }
}


provider "aws"{
    region = "ap-south-1"
    profile = "oasian"
}

resource "aws_key_pair" "oasian_rvm_ssh"{
    key_name = "oasian_rvm_key"
    public_key = file(pathexpand("~/.ssh/ed25519_oasian_aws.pub"))
}


resource "aws_security_group" "oasian_sg"{
   name = "oasian_sg"
   description = "Allow ssh and trafic at 4000"

    ingress {
      from_port = 22
      to_port = 22
      protocol = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
   }
ingress {
      from_port = 443
      to_port = 443
      protocol = "tcp"
      cidr_blocks  = ["0.0.0.0/0"]

   }

   egress {
     from_port = 0 
     to_port = 0
     protocol = "-1"
     cidr_blocks = ["0.0.0.0/0"]
   }

}

resource "aws_eip" "oasian_eip"{
   domain = "vpc"
   instance = aws_instance.oasian_server.id

   tags = {
     Name = "oasian_eip"
   }
}


resource "aws_instance" "oasian_server" {
    ami = "ami-0105dbe9500d512b5"
    instance_type = "t8i.small"

    tags = {
        Name = "oasian_server"
    }

    vpc_security_group_ids = [
      aws_security_group.oasian_sg.id
    ]
    key_name = aws_key_pair.oasian_rvm_ssh.key_name

    root_block_device {
      volume_size = 32
      volume_type = "gp3"
      delete_on_termination = true
      encrypted = true
    }
    
}


output "instance_ip"{
  value = aws_eip.oasian_eip.public_ip 
}
