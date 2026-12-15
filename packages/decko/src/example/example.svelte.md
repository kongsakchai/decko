---
title: Dotfiles with chezmoi
tags:
    - dotfiles
    - chezmoi
    - slide
---

<!--global paginate: true -->

<!--local
layout: cover-center
-->

<!--
<h3>Decko</h3>
-->

# Dotfiles with chezmoi

จัดการ dotfiles อย่างเป็นระบบด้วย chezmoi @{ transition:fade }

> There's no place like `$HOME` 🏠 @{ transition:fade }

Check Step @{ step-3="bg-red-500" }

---

::: .h-[1280px]

:::

555

---

## 📁 Dotfiles คืออะไร @{ transition:fade }

ไฟล์ที่ขึ้นต้นด้วย `.` ใช้เก็บการตั้งค่า / คอนฟิกของเครื่อง @{ transition:fade }

```sh
~
├── .zshrc
├── .gitconfig
├── .vimrc
└── .config
    ├── nvim
    └── alacritty
```

> เป็นของสะสมที่ทุกคนมีติดเครื่องกันอยู่แล้ว @{ transition:fade }

---

## 😫 ปัญหาของ Dotfiles @{ transition:fade }

:::split split="2, 2" split-gap=1rem

**🌀 กระจัดกระจาย**

คอนฟิกกระจายอยู่ตามโฟลเดอร์ยับเยอะ จำไม่ได้ว่าเก็บอะไรไว้ที่ไหน @{ .opacity-0 step-1="opacity-100" }

**🖥️ อยากได้คอนฟิกเดียวกัน**

ทั้งเครื่องที่ทำงาน / เครื่องส่วนตัว อยากให้เหมือนกันหมด @{ .opacity-0 step-2="opacity-100" }

**🐌 ตั้งค่าใหม่ทั้งวัน**

เปลี่ยนเครื่องทีไร ตั้งค่าใหม่กันทั้งวัน เสียเวลานาน @{ .opacity-0 step-3="opacity-100" }

**😰 แก้ทีละเครื่อง**

แก้มือ ๆ ทีละเครื่อง เสี่ยงเซ็ตติงไม่ตรงกัน แถมกลัวพลาดพังทั้งเครื่อง @{ .opacity-0 step-4="opacity-100" }

:::

---

<!-- step: 3 -->

## 🕰️ วิธีแบบดั้งเดิม @{ transition:fade }

:::split split=3 split-gap=1rem

**📋 สำรองด้วยมือ** @{ transition:fade }

```sh
cp ~/.zshrc ~/backup/
```

ไม่ยั่งยืน ลืมอัปเดตแน่นอน @{ .opacity-0 step-1="opacity-100" }

**🔗 Symlink ด้วยมือ** @{ transition:fade }

```sh
ln -s ~/dotfiles/.zshrc ~/.zshrc
```

ต้องคอยลิงก์เองทุกไฟล์ @{ .opacity-0 step-2="opacity-100" }

**🏦 Bare Git Repo** @{ transition:fade }

```sh
git init --bare $HOME/.cfg
alias config='/usr/bin/git
  --git-dir=$HOME/.cfg
  --work-tree=$HOME'
```

ดีขึ้นมาก แต่ยังจัดการสิทธิ / secret ไม่ได้ @{ .opacity-0 step-3="opacity-100" }

:::

> Ref: <https://www.atlassian.com/git/tutorials/dotfiles> @{ transition:fade }

---

## 🤝 จากของเก่า สู่ของใหม่ @{ transition:fade }

แค่สองคำสั่ง ก็กลายเป็น dotfiles manager แล้ว

```sh step
git init --bare $HOME/.cfg
alias config='/usr/bin/git --git-dir=$HOME/.cfg --work-tree=$HOME'
config add .zshrc
>>>>>
chezmoi init
chezmoi add .zshrc
```

> เปลี่ยนจากการจดจำ alias เป็นคำสั่งที่จดจำได้ง่ายกว่า @{ transition:fade }

---

<!--local layout: center -->

## 🛠️ เครื่องมือจัดการ Dotfiles @{ transition:fade }

| Tool        | จุดเด่น                            |
| ----------- | ---------------------------------- |
| GNU Stow    | จัดการ symlink จากโฟลเดอร์เดียว    |
| **chezmoi** | **ครบเครื่อง + template + secret** |
| Nix         | จัดการทั้งระบบเลย (อีกขั้น)        |

---

## 🧑‍💻 chezmoi คืออะไร @{ transition:fade }

dotfiles manager ที่เขียนด้วย **Go** @{ transition:fade }

:::split split=2 split-gap=2rem

**📥 บันทึกง่าย** @{ transition:fade }

- `chezmoi add` เอาไฟล์คอนฟิกเข้าสู่ source ทันที
- ดู diff ก่อน apply ทุกครั้ง
- เก็บเป็น git repo ธรรมดา ต่อ GitHub ได้เลย

**🧩 ปรับให้เหมาะแต่ละเครื่อง** @{ transition:fade }

- Template (Go template) ปรับค่าต่อเครื่องได้
- จัดการ secret ผ่าน pass / 1Password / Bitwarden / age
- ใช้ได้ทั้ง Linux / macOS / Windows

:::

> <https://www.chezmoi.io/> @{ transition:fade }

---

## ⚙️ ติดตั้ง @{ transition:fade }

:::split split=2 split-gap=1rem

**🍎 macOS / Linux** @{ transition:fade }

```sh
brew install chezmoi

# หรือ auto install
sh -c "$(curl -fsLS chezmoi.io/get)"
```

**🪟 Windows / 🐧 Arch** @{ transition:fade }

```sh
winget install twpayne.chezmoi
```

```sh
pacman -S chezmoi
```

:::

---

<!--local layout: center -->

## 🧠 แนวคิดหลัก @{ transition:fade }

```mermaid
flowchart LR
    A[ไฟล์ในเครื่อง] -- chezmoi add --> S[(Source Directory)]
    S -- git push / pull --> R[(Git Remote)]
    R -- pull --> S
    S -- chezmoi apply --> H[Home เครื่องใหม่]
```

:::split split=2 split-gap=2rem

**Source state** @{ transition:fade }

สิ่งที่ต้องการ เก็บใน git @{ transition:fade }

**Target state** @{ transition:fade }

สิ่งที่ควรเกิดขึ้นบนเครื่องจริง @{ transition:fade }

:::

---

## ⌨️ คำสั่งที่ควรรู้ @{ transition:fade }

:::split split="1 1" split-gap=2rem

```sh
chezmoi add ~/.zshrc      # add
chezmoi diff              # diff
chezmoi apply             # apply
chezmoi edit ~/.zshrc     # edit
chezmoi cd                # cd
chezmoi update            # update
chezmoi managed           # managed
```

**เคล็ดลับ** @{ transition:fade }

- `diff` ก่อน `apply` ทุกครั้ง ไม่ต้องกลัวพัง
- `cd` เปิด subshell ใน source directory ให้เลย
- `update` = pull + apply ในคำสั่งเดียว
- `managed` ไว้ดูว่า chezmoi ถือครองไฟล์อะไรบ้าง

:::

---

<!-- step: 3 -->

## 🚀 ลองใช้ดู @{ transition:fade }

```sh
# 1) init ที่เก็บ source (สร้าง git repo ให้อัตโนมัติ)
chezmoi init https://github.com/user/dotfiles.git
```

```sh .opacity-0 step-1="opacity-100" .transition-all
# 2) เพิ่มไฟล์เข้าเครื่องมือ
chezmoi add ~/.gitconfig
chezmoi add ~/.zshrc
```

```sh .opacity-0 step-2="opacity-100" .transition-all
# 3) ตรวจแล้วค่อยนำไปใช้
chezmoi diff
chezmoi apply
```

> แล้วทุกเครื่องก็จะได้คอนฟิกเดียวกัน 🎉 @{ transition:fade }

---

## 🗂️ โครงสร้าง Source ของ chezmoi @{ transition:fade }

:::split split=2 split-gap=2rem

```sh
dotfiles
├── .chezmoi.toml
├── dot_zshrc
├── dot_gitconfig
├── dot_config
│   ├── nvim
│   │   └── init.lua
│   └── alacritty
│       └── alacritty.toml
├── private_dot_ssh
│   └── config
└── run_once_install.sh
```

**กติกาการตั้งชื่อ** @{ transition:fade }

- `dot_` → กลายเป็น `.` ด้านหน้าไฟล์
- `private_` → permission `600`
- `run_once_` → รันแค่ครั้งแรก
- ชื่อใน repo คือ "สิ่งที่ควรจะเป็น" ไม่ใช่ที่อยู่จริงของไฟล์

:::

---

## 🎨 Template @{ transition:fade }

คอนฟิกชุดเดียว แต่แต่ละเครื่องได้ค่าที่ไม่เหมือนกัน @{ transition:fade }

:::split split="1 1" split-gap=2rem

```go
{{ if eq .chezmoi.hostname "office-laptop" }}
    git_user = "kong"
{{ else }}
    git_user = "kong-home"
{{ end }}
```

**ข้อมูลต่อเครื่อง** @{ transition:fade }

- ดูค่าตัวแปรที่มีทั้งหมดด้วย `chezmoi data`
- ใช้ `chezmoi.hostname`, `chezmoi.os`, `chezmoi.username` ได้เลย
- ไฟล์ที่เป็น template ลงท้ายด้วย `.tmpl` เช่น `dot_gitconfig.tmpl`

:::

---

## 🔐 Secret @{ transition:fade }

ข้อมูลลับไม่ควรอยู่ใน git ตรง ๆ @{ transition:fade }

:::split split=2 split-gap=2rem

**ผู้ให้บริการ secret** @{ transition:fade }

- Keyring
- pass / gopass
- 1Password / Bitwarden
- AWS Secrets Manager
- หรือ encrypt ใน repo ด้วย **age**

**เอาไฟล์ลับเข้าไป** @{ transition:fade }

```sh
# ต้องตั้งค่า age ก่อน
chezmoi add --encrypt \
    ~/.ssh/id_rsa

# apply จะดึงค่าอัตโนมัติ
chezmoi apply
```

:::

---

<!-- layout: center -->
<!-- step: 3 -->

## ✅ สรุป @{ transition:fade }

- Dotfiles = การตั้งค่าทุกอย่างของเครื่องเรา @{ .opacity-0 step-1="opacity-100" .transition-all }
- chezmoi จัดการเป็นระบบผ่าน git + template @{ .opacity-0 step-1="opacity-100" .transition-all }
- ย้ายเครื่องใหม่แค่ `chezmoi init` + `chezmoi apply` @{ .opacity-0 step-2="opacity-100" .transition-all }
- เริ่มง่าย ๆ ได้เลย: `add` → `diff` → `apply` @{ .opacity-0 step-3="opacity-100" .transition-all }

> 🏠 There's no place like `$HOME` @{ transition:fade }

---

<!-- layout: center -->

## 📚 Ref @{ transition:fade }

- <https://www.chezmoi.io/> @{ transition:fade }
- <https://www.chezmoi.io/quick-start/> @{ transition:fade }
- <https://github.com/twpayne/chezmoi> @{ transition:fade }
- <https://www.atlassian.com/git/tutorials/dotfiles> @{ transition:fade }
- <https://www.gnu.org/software/stow/> @{ transition:fade }
