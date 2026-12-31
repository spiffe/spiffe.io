---
title: Extend SPIRE
description: Learn how to extend SPIRE with plugins
sidebar:
  label: Extending
  order: 100
scarf: high-interest
---

SPIRE is highly extensible via a plugin framework that allows many core operations to be added and customized. This page describes the types of plugins available, how to integrate plugins while deploying SPIRE, and has a link to the SPIRE Plugin SDK for those interested in authoring a plugin.

# Authoring SPIRE plugins

Refer to the [SPIRE Plugin SDK](https://github.com/spiffe/spire-plugin-sdk) GitHub page for documentation and templates that you can use to code your own SPIRE plugins.

# Node Attestor plugins

A Node Attestor implements validation logic for nodes (physical or virtual machines) that are attempting to establish their identity. Typically a Node Attestor is implemented as a plugin on the Server and with a corresponding plugin on the Agent. A Node Attestor plugin will often expose selectors that can be used when creating the registration entries that define a workload.

SPIRE comes with a set of built-in Node Attestor plugins for the [Server](/docs/latest/deploying/spire_server/) and [Agent](/docs/latest/deploying/spire_agent/) that support various cloud platforms, schedulers and other machine identity sources. Servers can have multiple Node Attestor plugins enabled simultaneously, however a given Agent may only have one Node Attestor plugin enabled at a time.

In addition, known third-party Node Attestor plugins include:

* https://github.com/spiffe/spire-tpm-plugin - This plugin allows SPIRE to attest to machines with a TPMv2 compatible Trusted Platform Module installed. The TPM holds the proof of identity of the machine, and SPIRE will require the TPM to provide a specific signed quote to prove it. Maintained by the SPIFFE community.

* https://github.com/zlabjp/spire-openstack-plugin - This plugin allows SPIRE to attest to nodes deployed by OpenStack and identify them by the OpenStack project ID and instance ID. 

# Workload Attestor plugins

While Node Attestors help SPIRE verify the identity of a node running a workload, Workload Attestors identify a specific workload running on that node. Workload attestors run on the Agent. A workload attestor may leverage kernel metadata retrieved during a call to the Workload API to determine the identity of a workload, but it may also choose to interrogate other local sources (such as the calling binary, the Docker daemon or the Kubernetes kubelet) to verify the identity of a workload. As with Node Attestor plugins, Workload Attestor plugins expose selectors that allow registration entries to be created for workloads based on the properties of the workload that the attestor verified.

SPIRE comes with a set of built-in Workload Attestor plugins for the [Agent](/docs/latest/deploying/spire_agent/).

# Upstream Authority plugins

UpstreamAuthority plugins allow the SPIRE Server to integrate with existing public key infrastructure, such that the certificates it generates derive from specific intermediate or root certificates supplied to SPIRE. By choosing or developing different UpstreamAuthority plugins it is possible to customize how SPIRE retrieves these certificates (for example from a file, or a particular secrets manager or certificate vault).

SPIRE comes with a set of built-in UpstreamAuthority plugins for the [Server](/docs/latest/deploying/spire_server/).

# Key Manager plugins

In some cases it might be desirable for SPIRE to avoid being exposed to a signing key at all - for example if the signing key is held in a secure hardware enclave. In such a case, the SPIRE Server and Agent can leverage Key Manager plugins to delegate the actual signing operation to another system (such as a TPM).

SPIRE comes with a set of built-in Key Manager plugins for the [Server](/docs/latest/deploying/spire_server/) and [Agent](/docs/latest/deploying/spire_agent/).

Note that the Key Manager is **not** provided with contextual metadata about the signing operation that it is performing (e.g., X.509 Certificate Signing Request). The SPIRE Server performs any necessary policy evaluation on the signing request itself, and hands hashed data to the Key Manager plugin that is used as an input for creating a signature. This means that a Key Manager plugin cannot be developed to evaluate the request outside of the SPIRE Server (e.g., Certificate Authority (CA) service in the case of X.509). The Upstream Authority plugin is the single method of integration between SPIRE and external CAs.

# Bundle Publisher plugins

BundlePublisher plugins allow the SPIRE Server to publish its trust bundle to external systems, and keep it up to date whenever the bundle changes. This makes the trust bundle available to systems that need to validate SPIFFE identities but have no direct access to the SPIRE Server, such as a Kubernetes ConfigMap or ClusterTrustBundle, an object storage bucket, or a cloud provider's trust anchor. Multiple BundlePublisher plugins can be enabled at the same time to publish the bundle to several destinations.

SPIRE comes with a set of built-in BundlePublisher plugins for the [Server](/docs/latest/deploying/spire_server/). For details on configuring them, see [Configuring trust bundle publishing](/docs/latest/deploying/configuring/#configuring-trust-bundle-publishing).

For example, the following configuration publishes the trust bundle to a Kubernetes ConfigMap:

```hcl
BundlePublisher "k8s_configmap" {
	plugin_data {
		clusters = {
			"example-cluster" = {
				configmap_name = "spire-bundle"
				configmap_key = "bundle.spiffe"
				namespace = "spire"
				format = "spiffe"
			}
		}
	}
}
```

# Notifier plugins

:::caution[Deprecated]
Notifier plugins are deprecated and replaced by [BundlePublisher plugins](#bundle-publisher-plugins). Use the `k8s_configmap` BundlePublisher in place of the `k8sbundle` Notifier, and the `gcp_cloudstorage` BundlePublisher in place of the `gcs_bundle` Notifier. Follow the migration sections for [`k8sbundle`](https://github.com/spiffe/spire/blob/SPIRE_LATEST_TAG/doc/plugin_server_notifier_k8sbundle.md#migrating-to-the-k8s_configmap-bundlepublisher) and [`gcs_bundle`](https://github.com/spiffe/spire/blob/SPIRE_LATEST_TAG/doc/plugin_server_notifier_gcs_bundle.md#migrating-to-the-gcp_cloudstorage-bundlepublisher), which cover keeping the bundle in PEM format, the format agents bootstrapping from it expect by default.
:::

Notifier plugins allow actions to be triggered in other systems when certain events occur on the SPIRE Server, and in some cases interrupt the event itself. Notifier plugins can support a number of different use cases, such as when certificate rotation events occur.

SPIRE comes with a set of built-in Notifier plugins for the [Server](/docs/latest/deploying/spire_server/).

# Working with first-party plugins

First party plugins can be enabled by including the appropriate configuration stanza in the `plugins` section of the Server or Agent configuration file. 

*   For instructions on modifying the Server and Agent configuration files, please follow [Configuring the SPIRE Server](/docs/latest/spire/using/configuring/).
*   For more information on enabling the plugins in the Server, read the [Server configuration guide](/docs/latest/deploying/spire_server/).
*   For more information on enabling the plugins in the Agent, read the [Agent configuration guide](/docs/latest/deploying/spire_agent/).

# Working with third party plugins

:::caution
Third party plugins are not officially supported by the SPIRE project, and may not work with the latest version of SPIRE. Please consult the authors of any third party plugins for details, and exercise caution when using third-party code.
:::

To use a third party plugin, you must obtain or build a plugin binary that is designed to run on your target architecture. The plugin binary must then be installed on the same machines running the SPIRE Agent or Server and have sufficient permissions to be executed by the same user that the SPIRE Agent or Server is running as.

Once this has been done, configuration of a third party plugin is done through adding a stanza to the Server or Agent configuration file, as for first party plugins described above. However the configuration block should also include a `plugin_cmd` stanza that specifies the path to the plugin binary on disk.

For example:

```
NodeAttestor "tpm" {
	plugin_cmd = "/path/to/plugin_cmd"
	plugin_checksum = "sha256 of the plugin binary"
	plugin_data {
		ca_path = "/opt/spire/.data/certs"
	}
}
```
