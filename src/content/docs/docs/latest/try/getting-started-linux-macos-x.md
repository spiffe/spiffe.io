---
title: Quickstart for Linux and macOS
description: Run SPIRE locally, register a workload by user ID, and inspect its X.509-SVID.
sidebar:
  order: 40
scarf: medium-interest
---

## Overview

In this exercise, the workload is a command you run in your shell. You'll
register it with SPIRE, then check that its certificate contains the SPIFFE ID
you assigned to it.

Use a test machine without another SPIRE installation running. The example
configuration is for local use. The Linux archive enables
insecure bootstrap so the agent can connect without a preconfigured trust bundle.
On macOS, the example server uses a test upstream CA whose private key is
included in the SPIRE repository.

## Prerequisites

* **Linux:** Use x86-64 or ARM64. Install `curl`, `sha256sum` and `tar`.
* **macOS:** Install the Xcode Command Line Tools and [Go](https://go.dev/dl/).
  You'll build SPIRE from source. The release's [go.mod](https://github.com/spiffe/spire/blob/SPIRE_LATEST_TAG/go.mod)
  specifies the required Go version. The build below enables [automatic toolchain selection](https://go.dev/doc/toolchain).
  For a containerized example, see [SPIRE 101 with Docker Compose](/docs/latest/try/spire101/).

Both paths use the `openssl` command. Run the commands as a regular user in
the same shell so you can stop both processes when you're done.

## Installing SPIRE

Create a private directory for the exercise. It will hold the example keys
and the SPIRE datastore.

```sh
demo_dir=$(mktemp -d) && cd "$demo_dir"
```

Follow the instructions for your operating system.

### Downloading SPIRE for Linux

Download the archive for your CPU and verify its checksum before unpacking it:

```sh
arch=$(uname -m)
case "$arch" in
  x86_64) arch=amd64 ;;
  aarch64) arch=arm64 ;;
esac
name="spire-SPIRE_LATEST_VERSION-linux-${arch}-musl"
base="https://github.com/spiffe/spire/releases/download/SPIRE_LATEST_TAG"
curl -fLO "$base/$name.tar.gz" &&
  curl -fLO "$base/${name}_sha256sum.txt" &&
  sha256sum -c "${name}_sha256sum.txt" &&
  tar xzf "$name.tar.gz" &&
  cd spire-SPIRE_LATEST_VERSION
```

### Building SPIRE on macOS/Darwin

```sh
git clone --depth 1 --branch SPIRE_LATEST_TAG https://github.com/spiffe/spire.git
cd spire
mkdir -p bin
GOTOOLCHAIN=auto go build -o bin/ ./cmd/spire-server ./cmd/spire-agent
```

## Starting the SPIRE Server

Start the server with the sample configuration. It listens on the loopback
interface and issues identities in the `example.org` trust domain.

```sh
bin/spire-server run -config conf/server/server.conf >server.log 2>&1 &
server_pid=$!
```

Check that the server is ready:

```sh
bin/spire-server healthcheck
```

Wait for `Server is healthy.` before continuing. If the check fails, try it
again after a few seconds. Check `server.log` if the server doesn't start.

## Creating a join token to attest the agent to the server

SPIRE supports several [node attestation methods](/docs/latest/deploying/registering/#1-defining-the-spiffe-id-of-the-agent).
This example uses a join token that lets the agent authenticate to the server
once. Generate a token and save it in the private directory:

```sh
bin/spire-server token generate -spiffeID spiffe://example.org/myagent |
  awk '$1 == "Token:" {print $2}' > "$demo_dir/join-token"
```

## Starting the SPIRE Agent

The agent uses the token to join the trust domain. It then serves the
Workload API on a local Unix socket.

```sh
bin/spire-agent run -config conf/agent/agent.conf \
  -joinTokenFile "$demo_dir/join-token" >agent.log 2>&1 &
agent_pid=$!
```

Check that the agent is ready:

```sh
bin/spire-agent healthcheck
```

Wait for `Agent is healthy.` before continuing. If the agent fails to join,
check `agent.log`. If the token has expired or has already been used, generate
a new one before restarting the agent.

## Create a registration policy for your workload

Register `spiffe://example.org/myservice` under the agent you just started.
The selector matches the numeric user ID of your shell.

```sh
bin/spire-server entry create \
  -parentID spiffe://example.org/myagent \
  -spiffeID spiffe://example.org/myservice \
  -selector "unix:uid:$(id -u)"
```

Any process running as your user on this node can now obtain this identity.
If two services share a user account, use [additional selectors](/docs/latest/deploying/registering/#2-defining-the-spiffe-id-of-the-workload)
to distinguish them.

## Retrieve and inspect an X.509-SVID {#retrieve-and-view-a-x509-svid}

The following command calls the Workload API as your user. The agent matches
the caller's user ID against the registration entry and returns the SVID,
private key and trust bundle.

```sh
bin/spire-agent api fetch x509 -write "$demo_dir"
```

If no identity is available yet, give the agent a few seconds to pick up the
new entry and run the fetch command again. Inspect the certificate:

```sh
openssl x509 -in "$demo_dir/svid.0.pem" -text -noout
```

Look for the SPIFFE ID in the certificate's Subject Alternative Name extension:

```text
X509v3 Subject Alternative Name:
    URI:spiffe://example.org/myservice
```

## Clean up

Stop both processes and remove the temporary directory, including the
exported private key and the local datastore.

```sh
kill "$agent_pid" "$server_pid"
wait "$agent_pid" "$server_pid"
cd "$HOME" && rm -rf "$demo_dir"
```

## Next steps

The files you exported contain a snapshot of the workload's credentials.
Use a [Workload API client](/docs/latest/deploying/libraries/) to receive new
credentials as the agent rotates them. See [Configuring SPIRE](/docs/latest/deploying/configuring/)
to set up the server and agent for your environment.
