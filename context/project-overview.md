# Yuran Kelab

## Overview

Sistem catatan kutipan yuran kelab guru dan staf. Guru membayar melalui QR atau pindahan bank, memuat naik resit, dan admin mengesahkannya. Ia menggantikan semakan resit dan catatan secara manual.

## Goals

1. Guru nampak status 12 bulan yurannya pada satu skrin
2. Admin nampak semua resit yang menunggu pada skrin pertama selepas log masuk
3. Semua rekod disimpan dalam satu Google Sheet milik admin

## Core User Flow

1. Guru membuka link dan memilih namanya
2. Guru menanda bulan atau setahun penuh, dan jumlah dikira
3. Guru memuat turun QR atau menyalin nombor akaun, kemudian membayar melalui bank
4. Guru mengisi jumlah dibayar dan memuat naik resit
5. Admin menerima emel, membuka resit, kemudian mengesahkan atau menolak
6. Guru nampak cop Disahkan dan memuat turun resit ringkas

## Features

### Guru

- F-01 Kad yuran dan hantar bayaran

### Admin

- F-02 Log masuk dan pengesahan bayaran
- F-03 Senarai guru dan tetapan

## Scope

### In Scope

- Semua ciri F-01, F-02 dan F-03
- Satu kadar bulanan yang boleh diubah oleh admin

### Out of Scope

- Notifikasi WhatsApp
- Semakan automatik dengan bank
- Lebih daripada seorang admin
- PIN atau kata laluan guru

## Success Criteria

1. Satu bayaran bergerak dari hantaran guru hingga cop Disahkan tanpa admin menyentuh Sheet
2. Bulan yang sama tidak boleh dibayar dua kali
3. Resit bank tidak boleh dibuka tanpa log masuk admin

## Workflow Depth

**Level**: GA

GA: sistem merekod wang dan menyimpan resit bank. Sistem tidak memproses bayaran. Undang-undang yang berkaitan: PDPA (Malaysia).

| Level         | Used for                                                          | Checks (each adds to the one above)            |
| ------------- | ----------------------------------------------------------------- | ---------------------------------------------- |
| **Prototype** | Practice builds, demos, throwaway experiments                     | Build, run it, and look at it (a screenshot when it has a screen) |
| **Alpha**     | Real users, but the content only changes when the code does       | + every AC checked where it runs (staging or live), dated |
| **Beta**      | Others change content or data after launch (an admin, a CMS, user accounts) | + automated smoke test against the running app (throwaway accounts and data the script creates and deletes) |
| **GA**        | A GA risk: a mistake costs someone money or exposes their sensitive personal data | + code review + security review before launch + the checks for each GA risk below |

GA risks and their checks:

- **Money** (payments, subscriptions, deposits,
  payouts): money logic (prices, totals, shipping,
  discounts) runs on the server; payment-path audit; a
  forged "paid" notification is rejected; one real
  payment checked end to end before launch.
- **Sensitive personal data** (ID or passport numbers,
  health, finances, exact location, children's data,
  or records whose leak would harm someone, such as
  grades or HR files): each person reaches only their
  own records, checked with a test for every role; only
  what a feature uses is collected; a privacy notice
  says what is kept and why; a person can get, correct
  and delete their records; backups exist, and one
  restore is tried before launch. Ordinary account
  details (a name, an email, a sign-in handled by an
  auth provider) are not a GA risk on their own.

These are engineering checks, not legal advice; the
law's own requirements still apply.

Rules:

- **Money and sensitive personal data are always GA**,
  even inside a lower-level project — raise that
  feature's spec to GA.
- **Levels only go up mid-project, never down
  silently.** A prototype that becomes the real build
  moves up, and its checks catch up before launch.

Feature overrides:

- Tiada. Semua ciri mengikut GA.
