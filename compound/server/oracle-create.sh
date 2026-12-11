#!/usr/bin/env bash
# Compound: create its free Oracle Cloud server. Run in Oracle Cloud Shell,
# signed in to the account, in the home region:
#
#   curl -fsSL https://raw.githubusercontent.com/reigna-maker/tuff/main/compound/server/oracle-create.sh | bash
#
# Makes a network (VCN) with a public subnet and an internet gateway, lets
# in SSH (22, key only) and the web (80, 443), and starts an Always Free
# Arm server (VM.Standard.A1.Flex, 2 OCPUs, 12 GB) on Ubuntu 24.04 whose
# first boot runs compound/server/install.sh. Safe to run again: it reuses
# what already exists. Needs the SSH key ~/.ssh/compound.pub in Cloud Shell.
set -euo pipefail

T=${OCI_TENANCY:?OCI_TENANCY is not set: run this in Oracle Cloud Shell}
DOMAIN=${DOMAIN:-compound.adedire.net}
KEY=${KEY:-$HOME/.ssh/compound.pub}
OCPUS=${OCPUS:-2}
MEMORY=${MEMORY:-12}
[ -f "$KEY" ] || { echo "No SSH key at $KEY"; exit 1; }
q() { oci "$@" --raw-output; }
say() { echo "== $*"; }

AD=$(q iam availability-domain list -c "$T" --query 'data[0].name')
say "Availability domain: $AD"

VCN=$(q network vcn list -c "$T" --display-name compound-vcn --query 'data[0].id' || true)
if [ -z "$VCN" ] || [ "$VCN" = "None" ]; then
  VCN=$(q network vcn create -c "$T" --cidr-blocks '["10.0.0.0/16"]' --display-name compound-vcn --dns-label compound --wait-for-state AVAILABLE --query data.id)
fi
say "Network: $VCN"

IGW=$(q network internet-gateway list -c "$T" --vcn-id "$VCN" --query 'data[0].id' || true)
if [ -z "$IGW" ] || [ "$IGW" = "None" ]; then
  IGW=$(q network internet-gateway create -c "$T" --vcn-id "$VCN" --is-enabled true --display-name compound-igw --wait-for-state AVAILABLE --query data.id)
fi
RT=$(q network vcn get --vcn-id "$VCN" --query 'data."default-route-table-id"')
oci network route-table update --rt-id "$RT" --force \
  --route-rules "[{\"destination\":\"0.0.0.0/0\",\"destinationType\":\"CIDR_BLOCK\",\"networkEntityId\":\"$IGW\"}]" >/dev/null
say "Internet gateway and route: ready"

SL=$(q network vcn get --vcn-id "$VCN" --query 'data."default-security-list-id"')
rule() { echo "{\"source\":\"0.0.0.0/0\",\"protocol\":\"6\",\"isStateless\":false,\"tcpOptions\":{\"destinationPortRange\":{\"min\":$1,\"max\":$1}}}"; }
oci network security-list update --security-list-id "$SL" --force \
  --ingress-security-rules "[$(rule 22),$(rule 80),$(rule 443),{\"source\":\"0.0.0.0/0\",\"protocol\":\"1\",\"isStateless\":false,\"icmpOptions\":{\"type\":3,\"code\":4}}]" \
  --egress-security-rules '[{"destination":"0.0.0.0/0","protocol":"all","isStateless":false}]' >/dev/null
say "Firewall: SSH (22) and web (80, 443) open"

SUBNET=$(q network subnet list -c "$T" --vcn-id "$VCN" --query 'data[0].id' || true)
if [ -z "$SUBNET" ] || [ "$SUBNET" = "None" ]; then
  SUBNET=$(q network subnet create -c "$T" --vcn-id "$VCN" --cidr-block 10.0.0.0/24 --display-name compound-subnet --dns-label web --wait-for-state AVAILABLE --query data.id)
fi
say "Subnet: $SUBNET"

ID=$(q compute instance list -c "$T" --display-name compound --lifecycle-state RUNNING --query 'data[0].id' || true)
if [ -z "$ID" ] || [ "$ID" = "None" ]; then
  IMG=$(q compute image list -c "$T" --operating-system "Canonical Ubuntu" --operating-system-version "24.04" --shape VM.Standard.A1.Flex --sort-by TIMECREATED --sort-order DESC --query 'data[0].id')
  say "Image: Ubuntu 24.04 ($IMG)"
  INIT=$(mktemp)
  cat > "$INIT" <<EOF
#!/bin/bash
curl -fsSL https://raw.githubusercontent.com/reigna-maker/tuff/main/compound/server/install.sh | DOMAIN=$DOMAIN bash
EOF
  say "Starting the server (this can take a few minutes)..."
  if ! ID=$(oci compute instance launch -c "$T" --availability-domain "$AD" \
      --shape VM.Standard.A1.Flex --shape-config "{\"ocpus\":$OCPUS,\"memoryInGBs\":$MEMORY}" \
      --image-id "$IMG" --subnet-id "$SUBNET" --assign-public-ip true \
      --display-name compound --boot-volume-size-in-gbs 100 \
      --ssh-authorized-keys-file "$KEY" --user-data-file "$INIT" \
      --wait-for-state RUNNING --max-wait-seconds 900 --query data.id --raw-output); then
    echo "Oracle could not start the server. If it says 'Out of host capacity', Oracle has no free Arm servers in this region right now: run this again later."
    exit 1
  fi
fi
IP=$(q compute instance list-vnics --instance-id "$ID" --query 'data[0]."public-ip"')
say "Server running: $ID"
say "PUBLIC IP: $IP"
echo "Point $DOMAIN at $IP (an A record), then Compound sets itself up within about 20 minutes."
