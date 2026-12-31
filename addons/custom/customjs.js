const script = document.createElement("script")
script.src = "https://code.iconify.design/iconify-icon/3.0.0/iconify-icon.min.js"
document.head.appendChild(script)


// Code for light dark switch
const themeSelect = document.querySelector("#tsd-theme")
// Add the custom toggle switch into the div
themeSelect.insertAdjacentHTML('beforebegin',`<input type="checkbox" id="theme-checkbox" /><label for="theme-checkbox"><div></div><span><svgxmlns="http://www.w3.org/2000/svg"viewBox="0 0 24 24"fill="currentColor"class="w-6 h-6"><pathfill-rule="evenodd"d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"clip-rule="evenodd"></path></svg></span><span><svgxmlns="http://www.w3.org/2000/svg"viewBox="0 0 24 24"fill="currentColor"class="w-6 h-6"><pathd="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z"></path></svg></span></label>`)

const checkbox = document.querySelector("#theme-checkbox") // Sets how the switch is toggled in the above html
checkbox.checked = themeSelect.value === "dark"

const themeText = document.querySelector(".settings-label") // Change the theme text
themeText.textContent = "Dark Mode"

checkbox.addEventListener("change", () => {
    const value = checkbox.checked ? "dark" : "light"
    themeSelect.value = value
    themeSelect.dispatchEvent( // On change tell the docs about it
        new Event("change", { bubbles: true })
    );
    themeText.textContent = themeSelect.value + " Mode" // Flips the light and dark mode text
})
themeSelect.remove()

document.addEventListener("DOMContentLoaded",() => {
    // Change sidebar title
    const sideBarTitle = document.querySelector('nav.tsd-navigation > a[href$="index.html"]');
    sideBarTitle.textContent = "🏠︎ Home Page"
    sideBarTitle.style.fontWeight = "bold"
    sideBarTitle.style.backgroundColor = "transparent"

    // Change to icons
    const navigationLinks = document.getElementById("tsd-toolbar-links")
    const links = {
        "github":"github.com/ml76-coder",
        "discord":"discord.com/users/1488518110217764925",
        "reddit":"www.reddit.com/user/TheRogueViking/"
    }

    for (const [type,link] of Object.entries(links)) {
        const linkElement = navigationLinks.querySelector(`a[href="https://${link}"]`)
        linkElement.innerHTML = `<iconify-icon icon="simple-icons:${type}"></iconify-icon>`
    }
    const bloxdhub = navigationLinks.querySelector('a[href="https://bloxdhub.com/@TheRogueViking"]')
    bloxdhub.innerHTML = `<img id="bloxdhublogo" src="https://raw.githubusercontent.com/ml76-coder/BloxdCodeTools/main/addons/custom/bloxdhub.png">`
})
