# TeachHub Deployment and Access Model

**Status:** Requirements baseline — proposed architecture, not an implemented capability  
**Applies to:** Hosted, institution-local and hybrid deployments

## 1. Objective

TeachHub must serve institutions with different infrastructure without splitting the product into separate editions or requiring every institution to buy and operate a server.

The same application, domain model, security controls and modular capabilities should be deployable in more than one environment. The institution's infrastructure determines the deployment profile, not which core educational capabilities it is allowed to use.

## 2. Deployment profiles

### Hosted

TeachHub is operated on managed or centrally maintained infrastructure. This is the adoption path for institutions that have campus Wi-Fi or internet access but do not own or operate application servers.

Responsibilities for hosting, updates, backups, monitoring, incident response and data custody must be explicit in the service agreement and operating model.

### Institution-local

TeachHub is installed on infrastructure controlled by the institution. Users can reach it through the institution's local network, including campus Wi-Fi, without requiring every request to travel over the public internet.

This profile requires documented hardware sizing, supported operating systems, installation and upgrade automation, backup/restore, monitoring, security patching and local administrator responsibilities.

### Hybrid

A hosted deployment may be complemented by selected local services, resource caches or learning-resource mirrors. Hybrid operation should be introduced only for a demonstrated requirement and must define which system is authoritative for each data type.

These profiles must share the same supported software and security model. They must not become independently drifting codebases.

## 3. Browser-first access

- Core TeachHub workflows must be usable through a modern browser.
- Students and staff should be able to use personal phones, tablets and computers.
- Installing a native mobile application must not be required for core access.
- Responsive design and accessibility are platform requirements, not optional polish.
- A Progressive Web App may offer optional home-screen installation, caching and selected notifications. It is an enhancement, not the only route into TeachHub.

Campus Wi-Fi is a connectivity method. It does not prove that an institution owns a server, that its Wi-Fi has internet access, or that TeachHub is hosted locally.

## 4. Offline capability: define it per workflow

Do not use the word offline as a blanket promise. Distinguish:

| Capability | Initial design priority | Important boundary |
|---|---|---|
| Read downloaded learning resources | High | Respect licences, expiry and institutional access policy |
| Work on personal project drafts | High | Preserve local versions and make sync status visible |
| Submit an assignment while disconnected | Later, with explicit design | Preserve submission time semantics and avoid false confirmation |
| Edit grades, enrolments or finance records offline | Not an initial assumption | Requires conflict resolution, authorization, audit and reconciliation |
| Authentication while disconnected | Separate security decision | Revocation and expired credentials must be handled safely |

A local server can keep selected services available when the public internet is unavailable, but it does not automatically make every personal device or cloud-dependent integration offline-capable.

For any future offline write workflow, define:
- Which data may be stored on the device.
- Encryption and device-loss protections.
- Actor and institutional authorization.
- Local version identifiers and change history.
- Conflict detection and resolution rules.
- Server acceptance and rejection behaviour.
- Audit events and synchronisation receipts.
- Access revocation and retention behaviour.

Never silently resolve conflicting grades, payments, enrolments, identity changes or assessment decisions.

## 5. Security and data ownership

- Tenant and institutional authorization must be enforced server-side for every deployment profile.
- A local network location or Wi-Fi connection is not an identity or authorization signal.
- Institution-private records remain institution-controlled and must not leak into shared learning-resource or AI retrieval contexts.
- Personal student work and institutional academic records require distinct ownership and retention rules.
- Local and hosted deployments must use equivalent authorization, audit and data-protection controls.
- Secrets must not be embedded in browser code or committed to the repository.

## 6. Deployment acceptance checklist

A profile is supported only after evidence exists for:

1. Repeatable installation, configuration, upgrade and rollback.
2. Institution onboarding and isolation tests.
3. Authentication, membership and permission enforcement.
4. Backup, restore and recovery testing.
5. Security updates, secrets management and operational monitoring.
6. Resource sizing and performance on representative workloads.
7. Browser compatibility, including common low-cost Android devices.
8. Network interruption and recovery behaviour.
9. Clear operator responsibilities and documented support procedures.
10. Data export and institution exit procedures.

## 7. Current implementation status

This document records confirmed product requirements and proposed design boundaries. It does not establish that TeachHub currently supports local installation, hybrid operation, offline synchronisation, PWA behaviour or production-grade multi-tenant isolation. Those capabilities require implementation and acceptance tests.

## 8. Architecture decision

Adopt one browser-first TeachHub platform with hosted and institution-local deployment profiles, and permit hybrid deployment where justified. Do not require institutions to own servers. Do not require students to install an application. Treat offline support as a set of explicit, tested workflow capabilities rather than a general marketing claim.


## 9. Android installability (PWA)

TeachHub should be installable from its HTTPS website on supported Android browsers, while remaining fully usable as a normal browser site. A native Android application is not required for the initial mobile experience.

The repository has an existing `@ducanh2912/next-pwa` integration. The web manifest and icon assets are part of the installability contract. The service worker is generated during a production build and must not be committed as a generated artifact.

Initial PWA scope:
- Installable standalone browser experience, with an app name, theme and icon.
- Responsive browser UI on Android phones and other devices.
- No mandatory Play Store listing or APK.
- No runtime caching of authenticated pages or API responses until a separate privacy and offline-data design has been reviewed.
- Offline learning packs and personal drafts are future workflow-specific capabilities, not implied by app installation.

Acceptance checks before claiming Android installation is verified:
1. Production build succeeds and emits the service worker and Workbox runtime.
2. Manifest is served with valid JSON and all referenced icons return successfully.
3. Site is served over HTTPS with service worker scope covering the application.
4. Chrome on Android offers installation and launches the standalone experience.
5. Authentication, logout, account switching and service-worker updates do not expose another user's cached content.
6. Browser access continues to work when PWA installation is unavailable.

The icon currently added is a provisional platform mark; replace it with an owner-approved brand asset before public launch if desired.
