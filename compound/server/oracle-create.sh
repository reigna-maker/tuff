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
# what already exists, and tries every data centre in the region. Makes the
# SSH key ~/.ssh/compound the first time it runs.
set -euo pipefail

T=${OCI_TENANCY:?OCI_TENANCY is not set: run this in Oracle Cloud Shell}
DOMAIN=${DOMAIN:-compound.adedire.net}
KEY=${KEY:-$HOME/.ssh/compound.pub}
OCPUS=${OCPUS:-2}
MEMORY=${MEMORY:-12}
# How many rounds to try when Oracle has no free servers, and the minutes
# between rounds: TRIES=20 keeps at it for about an hour.
TRIES=${TRIES:-1}
WAIT_MINUTES=${WAIT_MINUTES:-3}
# The key that opens the server from this Cloud Shell, made the first time.
if [ ! -f "$KEY" ] && [ "$KEY" = "$HOME/.ssh/compound.pub" ]; then
  mkdir -p -m 700 "$HOME/.ssh"
  ssh-keygen -q -t ed25519 -f "$HOME/.ssh/compound" -N '' -C compound
  echo "== Made the server key (~/.ssh/compound): it stays in this Cloud Shell"
fi
[ -f "$KEY" ] || { echo "No SSH key at $KEY"; exit 1; }
q() { oci "$@" --raw-output; }
say() { echo "== $*"; }

# Every availability domain (data centre) in the region: free Arm servers
# often run out in one while another still has room, so the launch below
# tries each in turn.
mapfile -t ADS < <(oci iam availability-domain list -c "$T" | jq -r '.data[].name')
[ "${#ADS[@]}" -gt 0 ] || { echo "Oracle listed no availability domains for this account."; exit 1; }
say "Availability domains: ${ADS[*]}"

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
  say "Server size: $OCPUS cores, $MEMORY GB memory"
  ID=''
  for try in $(seq 1 "$TRIES"); do
  for AD in "${ADS[@]}"; do
    say "Starting the server in $AD (this can take a few minutes)..."
    if OUT=$(oci compute instance launch -c "$T" --availability-domain "$AD" \
        --shape VM.Standard.A1.Flex --shape-config "{\"ocpus\":$OCPUS,\"memoryInGBs\":$MEMORY}" \
        --image-id "$IMG" --subnet-id "$SUBNET" --assign-public-ip true \
        --display-name compound --boot-volume-size-in-gbs 100 \
        --ssh-authorized-keys-file "$KEY" --user-data-file "$INIT" \
        --wait-for-state RUNNING --max-wait-seconds 900 --query data.id --raw-output 2>&1); then
      ID=$(printf '%s\n' "$OUT" | grep -o 'ocid1\.instance[^"[:space:]]*' | head -1)
      [ -n "$ID" ] && break
    fi
    if printf '%s' "$OUT" | grep -qi 'capacity'; then
      say "No free Arm servers in $AD right now."
      continue
    fi
    printf '%s\n' "$OUT"
    echo "Oracle could not start the server (the message above says why). Send a screenshot of it to Claude."
    exit 1
  done
  [ -n "$ID" ] && break
  if [ "$try" -lt "$TRIES" ]; then
    say "Round $try of $TRIES: no space yet. Trying again in $WAIT_MINUTES minutes ($(date -u '+%H:%M') UTC). Keep this tab open."
    sleep $((WAIT_MINUTES * 60))
  fi
  done
  if [ -z "$ID" ]; then
    echo
    echo "OUT OF CAPACITY: Oracle has no free Arm servers in this region right now ($TRIES round(s) tried)."
    echo "Nothing is broken and nothing was charged. Paste the same line again later; it carries on from here."
    exit 1
  fi
fi
IP=$(q compute instance list-vnics --instance-id "$ID" --query 'data[0]."public-ip"')
say "Server running: $ID"
say "PUBLIC IP: $IP"
echo "Point $DOMAIN at $IP (an A record), then Compound sets itself up within about 20 minutes."
