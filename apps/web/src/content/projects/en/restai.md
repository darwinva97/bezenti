---
locale: en
key: restai
topics: [systems, ecommerce]
category: systems
image: /images/services/crm.jpg
cardImage: /images/services/crm-card.jpg
imageAlt: "RestAI — restaurant POS"
slug: restai-restaurant-pos
title: "RestAI · Restaurant POS"
description: "Multi-tenant restaurant POS with SUNAT electronic invoicing: cash register, kitchen orders, inventory and electronic receipts for multiple locations from one platform."
client: "Bezenti"
year: 2025
featured: false
services: [systems, ecommerce]
results:
  - { value: "SUNAT", label: "electronic invoicing" }
  - { value: "Multi-tenant", label: "several restaurants" }
  - { value: "POS", label: "register & kitchen orders" }
---

RestAI is a multi-tenant hospitality system: point of sale, kitchen orders and inventory for restaurants, with integrated SUNAT electronic invoicing to operate without friction with the tax authority.

## The challenge

A restaurant needs its cash register, kitchen and invoicing to work together, and an operator running several locations can't maintain separate systems. The goal was a multi-tenant POS with Peruvian electronic invoicing, without depending on fragile integrations.

## What we did

A complete hospitality system:

- Point of sale with orders sent to the kitchen.
- Inventory and recipe management.
- SUNAT electronic invoicing (receipts and invoices).
- Multi-tenant model to manage several restaurants or locations.

## How we built it

We modelled the hospitality domain as a multi-tenant system from the start: each restaurant isolates its catalogue, inventory and receipt numbering. SUNAT invoicing is treated as a module with explicit states, so every receipt is auditable as issued, cancelled or rejected.

## Results

A restaurant runs register, kitchen and invoicing in a single system, and the operator scales to more locations without duplicating infrastructure. Electronic issuance is integrated, not bolted on.
