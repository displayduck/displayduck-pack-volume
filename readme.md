<a id="readme-top"></a>

<div align="center">

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]

</div>


<br />
<div align="center">
  <a href="https://github.com/displayduck/displayduck-pack-volume">
    <img src="logo.png" alt="Logo" width="80" height="80">
  </a>

  <h3 align="center">DisplayDuck Volume</h3>

  <p align="center">
    Control system output devices and Windows mixer sessions.
  </p>
</div>

---

## About
DisplayDuck Volume provides live controls for system output devices and Windows mixer sessions. It supports horizontal or vertical layouts, mute controls, and optional regular-expression filtering for device names.

<p align="right">(<a href="#readme-top">back to top</a>)</p>


## Getting Started
Run these commands from this directory:

```bash
npm install
npm run build
```

Use `npm run development` while editing to rebuild the pack automatically.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Configurable options
| Setting | Type | Configurable Values | Default Value |
|---|---|---|---|
| Source | `select` | `System`<br />`Mixer` | `System` |
| Orientation | `select` | `horizontal`<br />`vertical` | `vertical` |
| Name filter | `string` | regular expression | empty |

The widget is available on Windows, where it uses the system audio and Windows mixer controls.

<p align="right">(<a href="#readme-top">back to top</a>)</p>


## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion, please fork the repo and create a pull request. You can also open an issue with the tag "enhancement".

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Contributors:

<a href="https://github.com/displayduck/displayduck-pack-volume/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=displayduck/displayduck-pack-volume" />
</a>


<p align="right">(<a href="#readme-top">back to top</a>)</p>


[contributors-shield]: https://img.shields.io/github/contributors/displayduck/displayduck-pack-volume.svg
[contributors-url]: https://github.com/displayduck/displayduck-pack-volume/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/displayduck/displayduck-pack-volume
[forks-url]: https://github.com/displayduck/displayduck-pack-volume/network/members
[stars-shield]: https://img.shields.io/github/stars/displayduck/displayduck-pack-volume
[stars-url]: https://github.com/displayduck/displayduck-pack-volume/stargazers
[issues-shield]: https://img.shields.io/github/issues/displayduck/displayduck-pack-volume
[issues-url]: https://github.com/displayduck/displayduck-pack-volume/issues
