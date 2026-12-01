My daily driver is a Framework 16 running Arch, Hyprland, and a hand-written Quickshell bar, all tuned to one matte black palette. At my desk it docks to an **EVGA RTX 3080 Ti** over a raw PCIe cable through the laptop's expansion bay. Everything below, including the compositor config, the theme, the eGPU wiring, and the bootloader, was built and debugged in an ongoing back-and-forth with **Claude Code**. Going from a bare Arch terminal to the desktop in the photo below took a day and a half, and writing it all by hand would have taken me weeks. Here's how it fits together.

![The finished matte black Hyprland desktop, showing a neofetch readout in Alacritty over a dark wave wallpaper.](/blog/oculink-egpu/hero.jpg)

*The actual desktop mid-session, running Hyprland and Quickshell with the matte black theme and the RTX 3080 Ti docked.*

```
michael@framework16 ~/dotfiles $ neofetch

OS              Arch Linux x86_64
Host            Framework Laptop 16
WM              Hyprland (config in Lua, not hyprlang)
Bar             Quickshell 0.3.0, hand-written QML
CPU             AMD Ryzen AI 9 HX 370
GPU (internal)  AMD Radeon 890M
GPU (docked)    NVIDIA RTX 3080 Ti via OCuLink
Display         2560x1600 @ 165Hz, BOE NE160QDM-NZ6
Terminal        Alacritty, JetBrainsMono Nerd Font
Theme           Matte Black, custom GTK + Kvantum + QML
```

## Why a Framework 16

The pitch for Framework was always the expansion bay: a laptop that ships with a literal empty slot on the back, meant to be filled with whatever module you want. For this build, that slot is the whole reason the eGPU mod is possible. Framework has since started selling an official [OCuLink Dev Kit](https://frame.work/products/framework-oculink-dev-kit) for exactly this (up to 128 Gbps bidirectional over 8 PCIe lanes by their own numbers, per the [OCuLink announcement](https://frame.work/blog/framework-laptop-16-upgrades-and-oculink-dev-kit)), but the mod started earlier as a community discovery. A Dual M.2 expansion bay module with an OCuLink adapter seated in one of its M.2 slots turns the bay's PCIe lanes into a standard external OCuLink connector. There's no Thunderbolt authorization and no `bolt` daemon to deal with. It's raw PCIe, which is the appeal, and also the catch, as you'll see below.

## Zero to desktop in a day and a half

Everything below started from a bare Arch terminal, with no desktop and no bootloader configuration beyond the installer defaults. Writing a Hyprland and Quickshell setup like this by hand, keybind by keybind, module by module, with a theme that has to agree with itself across three toolkits, is normally a weeks-long project. Doing it end to end with Claude Code, from that first prompt to the desktop in the screenshot above, took a day and a half.

The bootloader was its own small saga. This box boots [Limine](https://github.com/limine-bootloader/limine) straight into a btrfs root, so if a `pacman` update breaks something, I can pick last night's snapshot from the boot menu and reboot into it. Getting there took some work. Claude Code's first answer was that btrfs, Limine, and a Linux UKI (unified kernel image) weren't a supported combination. Once I pointed it at [basecamp/omarchy](https://github.com/basecamp/omarchy), DHH's opinionated Arch + Hyprland distro that ships exactly that combination, it found the working recipe and wired it up correctly. Lesson for next time: when an LLM says something isn't possible, sometimes it just hasn't looked at the repo that already does it.

Claude Code designed the desktop itself, including Hyprland's animation curves and window rules, the Quickshell bar, and the matte black theme across GTK, Qt, and QML, from very little input. I gave it a nudge to look at Omarchy's wiki for the general shape of a modern Hyprland setup, plus a color brief (the `#121212` / `#e68e0d` matte black ramp used throughout). The rest of this post covers what came out of that conversation, from the module layout in `hyprland.lua`, to the palette carried into GTK and Kvantum, to the bar assembled piece by piece in Quickshell.

## GNU Stow, and a bar built from nothing

The dotfiles are managed with [GNU Stow](https://www.gnu.org/software/stow/), with one package per concern: `hypr`, `quickshell`, `localbin`, `gtk`, `qt`, `uwsm`, `alacritty`, `shell`, and `webapps`. Stow symlinks every tracked file straight from the repo into `~/.config`, so the live config *is* the repo file and a content edit needs no deploy step. The rule to remember is to edit the file at its repo path, never through the symlink in `~/.config`. An editor that saves atomically (write a temp file, then rename it over the original) can silently replace the symlink with a plain file, and you won't see an error when it happens.

Hyprland here is configured in **Lua** instead of the usual hyprlang `.conf`. `hyprland.lua` is the entry point, and it loads every module by *absolute path* via `loadfile()`, because plain `require("modules.x")` doesn't resolve in this build:

- `load("modules/monitors.lua")`: displays
- `load("modules/envs.lua")`: environment variables
- `load("modules/bindings.lua")`: keybinds
- `load("modules/autostart.lua")`: launched once on session start

The bar and control center are Quickshell, built from hand-written QML files that resolve by filename, with no `qmldir`. `Theme.qml` and `Sys.qml` are `pragma Singleton` and hold the palette and cross-component state respectively (airplane mode mirrors `rfkill`, and auto-brightness owns the sensor process). Even the battery readout got a small correction. This machine's BIOS caps charging at 80% for battery longevity, so the bar shows charge as a fraction of that cap, and a pack charged to the cap reads 100%.

## One palette, three toolkits

The matte black theme is one color ramp, running from a `#121212` background up through `#1e1e1e` surfaces, with `#bebebe` text and a `#e68e0d` orange accent. It's defined once in Quickshell's `Theme.qml` and carried by hand into GTK and Qt, so every app on the desktop looks like it belongs.

GTK was the easy half. Both `adw-gtk3` (GTK3) and libadwaita (GTK4) expose their colors as named variables, so recoloring them takes one CSS override file per version. Qt was harder, because Kvantum needs a complete *style* on top of the palette. The theme here, `MatteBlack`, is vendored from [KvLibadwaita](https://github.com/GabePoel/KvLibadwaita) and recolored from its original mid-grey and blue to the matte ramp. Two other bases were rejected first, one for its 3D-beveled widgets, and the other for the blue baked into its SVG and its square menus. The recolor is a single-pass regex hex remap over the theme's SVG and `.kvconfig`, so it can be rerun if the base theme ever needs a refresh.

Two gotchas cost real debugging time. First, `qt6ct` has to keep `custom_palette=false` and let Kvantum own the palette. Turning palette overrides back on layers qt6ct's colors over Kvantum's and gives subtly wrong selection and disabled-state tints. Second, and more annoying, the `qt6ct` and Kvantum Manager GUIs both save atomically, so clicking "Apply" in either one silently de-stows the config file it touched by replacing the symlink with a plain file. The fix is to stop making changes through those GUIs and patch the repo file directly, then reload.

## Docking an RTX 3080 Ti over OCuLink

The physical build follows the community route instead of Framework's packaged kit. It's a third-party M.2-to-OCuLink adapter card seated in a Dual M.2 expansion bay module, an OCuLink cable from Amazon, and a small 3D-printed bezel to route the cable out cleanly, since the module's shell has no factory cutout for one. On the other end of that cable is an EVGA RTX 3080 Ti (Ampere GA102) on the open-source-friendly `nvidia-open` driver. One constraint I found early on shaped almost every decision after it:

![The Framework 16 opened up on a table, expansion bay module and M.2-to-OCuLink adapter laid out next to the OCuLink cable and tools, mid-install. Also say "hi" to Vina in the corner!](/blog/oculink-egpu/install.jpg)

*Mid-install: the expansion bay module, the M.2-to-OCuLink adapter, and the Amazon cable, laid out before reassembly.*

![Close-up of the OCuLink cable exiting a 3D-printed bezel on the back edge of the laptop.](/blog/oculink-egpu/cable.jpg)

*The cable exits through the 3D-printed bezel, because the module has no factory cutout for it.*

> **HARDWARE CONSTRAINT:** On this machine, the eGPU sits behind an SoC root port (`00:03.3`) that exposes no PCIe hotplug slot. That makes it **connect-at-boot only**, because hot-unplugging it during a live session risks hanging the PCIe bus.

Once I treated the eGPU as boot-time hardware, the rest of the setup followed.

**eGPU-primary when docked.** The first pass ran the AMD 890M as the primary compositor, with the eGPU's external monitors composited through it. That seemed like the obvious layout, since the iGPU drives the internal panel either way. It also caused odd NVIDIA utilization spikes that looked like a driver problem. The card itself idled fine (P8, fan off), though, and the spikes came from copying every frame across GPUs for the external displays. The fix was to flip which GPU is primary. When docked, the RTX 3080 Ti composites its own monitors and renders games natively, while the 890M stays dedicated to the internal `eDP-1` panel. That removed the copy path, and the spikes went with it.

**Docked vs. mobile, decided automatically.** A small script, `egpu-drm-devices`, runs at every login and resolves the live `/dev/dri` device nodes by PCI vendor ID, because `cardN` numbers aren't stable across boots and can't be hardcoded. It emits `AQ_DRM_DEVICES` for Hyprland's Aquamarine backend (NVIDIA first when docked, AMD-only when mobile) and turns on `GBM_BACKEND=nvidia-drm` and `__GLX_VENDOR_LIBRARY_NAME=nvidia` only when the card is present. Undock the laptop and take it to a coffee shop, and the same config runs iGPU-only without a separate profile or any manual step.

**A race at boot.** The eGPU's DisplayPort outputs register a moment after the internal panel does. Starting Quickshell or setting the wallpaper right at session start, before Hyprland's monitor list had settled, produced blank bars on the external monitors or a wallpaper that only reached one screen. Both `qs-start` and `wallpaper.sh` now poll `hyprctl monitors` in a tight loop and wait for the monitor count to stop changing (docked expects the panel plus at least one external output) before doing anything. A ~12-second ceiling keeps a stuck boot from waiting forever. The same scripts work whether one monitor shows up or three.

![The finished desk setup: the Framework 16 to the side, a dual-monitor arrangement in front of it, and the eGPU enclosure with RGB lighting visible under the desk.](/blog/oculink-egpu/desk.jpg)

*Docked, with both external monitors running off the eGPU and the laptop panel free for something else.*

One more fix landed the same night, unrelated to the GPU. Quickshell's Bluetooth panel talks to BlueZ directly but never registers a pairing agent, so newly paired devices didn't reconnect automatically after a reboot. A `bt-agent` autostart entry now handles the just-works pairing prompt, and the QML sets `d.trusted = true` as soon as a device finishes bonding, because PIN-less devices don't persist trust on their own.

## Where Claude Code helped most

Most of these files are short and specific to one machine, so the day-and-a-half build time above didn't come from typing faster. The biggest help was in debugging. Claude Code chased the NVIDIA utilization spikes back to a copy-path problem, and it traced the blank bars to a monitor-registration race that a blind sleep would only have papered over. Both fixes above are only a line or two, but finding the causes (a root port with no hotplug slot, and DisplayPort outputs that register late) is what took the back-and-forth.

A few habits kept that back-and-forth productive. Patch the real file in place instead of stacking a workaround around it (the eGPU commit touches seven files, and every change in it is needed). Respect the Stow symlink model by always editing the repo path. And check the running system after every change, with `quickshell log` after a QML edit or `hyprctl monitors` after a display change, to confirm the diff did what it looks like it does.

## What I'd tell someone trying this

- If your eGPU sits behind a root port with no hotplug slot, treat it as boot-time hardware from day one, before you find out by hot-unplugging it and hanging the bus.
- If an idle NVIDIA card shows utilization spikes, check the compositing path before blaming the driver, since cross-GPU copies can look exactly like that.
- Detect dock state at login and branch on it automatically, so you only maintain one config. Two hand-maintained configs will drift apart.
- When one theme has to span GTK, Qt, and a custom QML bar, pick one file as the source of truth for the palette and derive the rest from it.
- Never edit a Stow-managed config through a GUI's save button. If it can save atomically, it can silently break the symlink.

The full config, with every Lua module, every QML file, the Kvantum theme, and the helper scripts, is up at [github.com/sipesdev/dotfiles](https://github.com/sipesdev/dotfiles). It's Stow-managed with one package per concern, so you can clone it and read through any piece of it.

> **BEFORE YOU CLONE IT:** The hardware IDs, my home directory, and a handful of other values in this repo are hardcoded for my Framework 16, so don't expect `make stow` to give you a working desktop on different hardware. The part worth borrowing is the logic in the standalone scripts, mainly the login-time eGPU detection and GPU-primary switching in `egpu-drm-devices` and `~/.config/uwsm/env`. Those read and copy cleanly on their own.
