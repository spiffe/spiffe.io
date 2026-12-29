---
title: Before you switch SPIRE to ML-DSA
description: A request can succeed with the old key. Here’s how to tell whether a TLS handshake or a JWT-SVID used ML-DSA.
date: 2026-12-17
author: Andrés Vega
tags:
- SPIRE
- SPIFFE
draft: false
---

You can get an X.509-SVID signed with ML-DSA and still use ECDSA every time you connect to another service.

The CA signs the certificate. The workload uses its own private key to sign the TLS handshake. Changing the CA’s key leaves the workload’s key alone.

[SPIRE 1.16.1](https://github.com/spiffe/spire/releases/tag/v1.16.1) supports ML-DSA, a post-quantum signature algorithm, for both [X.509-SVIDs](https://github.com/spiffe/spiffe/blob/14c9d4ff5094a8a6bd1613136bba3d4e46a799f7/standards/X509-SVID.md) and [JWT-SVIDs](https://github.com/spiffe/spiffe/blob/14c9d4ff5094a8a6bd1613136bba3d4e46a799f7/standards/JWT-SVID.md). A service that authorizes callers by SPIFFE ID can keep the same access rule through the change.

Pick a request that succeeds today. Run it in an isolated SPIRE deployment with the same application and proxy builds you use in production. Keep the caller’s SPIFFE ID fixed. You want to see the signature change and the access decision stay the same.

If you use [go-spiffe v2.10.0](https://github.com/spiffe/go-spiffe/releases/tag/v2.10.0), check the build: ML-DSA support requires Go 1.27 or later.

## Which key did the workload use?

Start with the agent’s [`workload_x509_svid_key_type`](https://github.com/spiffe/spire/blob/v1.16.1/doc/spire_agent.md#agent-configuration-file). Set it to `"ml-dsa-65"` on the test caller’s agent. Leave the issuing CA alone. The similarly named `agent_svid_key_type` selects the agent’s own key.

Once the workload has a fresh X.509-SVID, inspect the leaf certificate it actually presents. Look at the [public key algorithm and the signature algorithm](https://www.rfc-editor.org/rfc/rfc9881.html#section-3). Here’s what to expect with a P-256 starting point and a SPIRE CA signing the leaf directly.

| Keys changed to ML-DSA-65 | CA signature on the leaf | Workload’s TLS 1.3 signature |
| --- | --- | --- |
| Workload only | ECDSA | ML-DSA-65 |
| Issuing CA only | ML-DSA-65 | ECDSA |
| Both | ML-DSA-65 | ML-DSA-65 |

Make a fresh mutual TLS connection with session resumption disabled. Check the [`CertificateVerify` signature](https://www.rfc-editor.org/rfc/rfc8446.html#section-4.4.3) at each end. If a proxy terminates TLS, check there. With connection pooling, a hundred successful requests might all be riding on a handshake that predates your change.

For the CA-only test, start a separate test deployment with the disk or memory KeyManager. Set `workload_x509_svid_key_type` back to `"ec-p256"`. Set `jwt_key_type` explicitly to its current value before changing the server’s [`ca_key_type`](https://github.com/spiffe/spire/blob/v1.16.1/doc/spire_server.md#server-configuration-file) to `"ml-dsa-65"`. Otherwise the JWT signing key type inherits the CA setting.

`ca_key_type` also affects the SPIRE Server’s own SVID key, so check that the agents can reconnect.

Once the new CA is active, repeat the handshake and check the chain each peer receives. While both issuers are trusted, try a still-valid leaf from the previous CA and a fresh one from the new CA. Both should work.

For the last row, keep the ML-DSA issuer and switch the workload key to `"ml-dsa-65"`. Repeat the test with a fresh SVID. Then try a valid SVID for a SPIFFE ID the service denies. The service should still refuse that request.

These signatures authenticate the peers. To find out how the connection’s encryption keys were established, check the TLS key exchange separately.

## Will the JWT-SVID fit?

With a JWT-SVID, SPIRE signs the token and the caller sends it to the service. The signature has to fit through every proxy along the way.

An ML-DSA-65 signature takes up 4,412 characters in a JWT-SVID. That’s just the part after the second dot. If your proxy limits a single header value to 4 KiB, it will reject the request before the service sees it.

[RFC 9964](https://www.rfc-editor.org/rfc/rfc9964.html#table-1) gives the signature sizes in bytes. Here’s what they cost after base64url encoding without padding.

| Algorithm | Signature bytes | Encoded characters |
| --- | ---: | ---: |
| ML-DSA-44 | 2,420 | 3,227 |
| ML-DSA-65 | 3,309 | 4,412 |
| ML-DSA-87 | 4,627 | 6,170 |

With ML-DSA-44, subtract 3,227 bytes for the signature, seven for `Bearer` and its trailing space, and two for the dots. Under that hypothetical limit, you’ve got 860 bytes left for the encoded header and claims.

For a JWT-only test, set `jwt_key_type` to `"ml-dsa-65"` and leave the CA setting alone. Use the actual caller. For example, [go-spiffe v2.9.0](https://github.com/spiffe/go-spiffe/blob/v2.9.0/svid/jwtsvid/svid.go) parses the token on fetch and excludes ML-DSA. A client can fail before it sends a byte.

## Did the JWT signing key rotate?

SPIRE can restore an existing signing key after a restart. The agent can also return a cached JWT-SVID. A successful request may tell you only that the old key still works.

1. When SPIRE publishes the new key, check that a running verifier picks it up. Start a fresh verifier with the updated bundle. Both should still accept a valid token signed with the old key.
2. Once the new key is active, send a fresh token through the application. Measure the `Authorization` field at each hop without logging the token. If a proxy limits the entire header block, include the other fields too. Check the verified token’s `alg` and `kid` against the new key. Confirm the service authenticates the original SPIFFE ID. A token issued only for another audience should fail.
3. While both keys are trusted, repeat the request with an unexpired token signed just before activation. After retirement, confirm that the old key has disappeared from both verifiers’ trusted key sets. An expired token would fail either way.

Repeat the test for each recipient. SPIRE 1.16.1 uses one active JWT signing key per server. You can test one audience at a time, but once that server switches keys, it signs new tokens for every audience with the new key.
