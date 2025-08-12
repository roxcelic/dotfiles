const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// variable initiation
let data = {
    themes: [],
    themeImages: [],
    defaultThemeName: "maomao",
    choice: process.argv[2],
    dir: {
        baseDir: "/home/roxie/.config/",
        fileDir: "/home/roxie/.config/scripts/data",
        cssDir: "/home/roxie/.config/theme/color.css",
        confDir: "/home/roxie/.config/hypr/hyprcolor.conf",
        kittyDir: "/home/roxie/.config/kitty/current-theme.conf"
    },
    fileExtension: ".json",
    themeData: {}
}

let loadWallpaper = (dir) => {
    return `swww img '${dir}';`
};

// load theme names
fs.readdirSync(data.dir.fileDir).filter(file => path.extname(file) === data.fileExtension).forEach(file => {
    data.themes.push(file.substring(0, file.length - data.fileExtension.length));
});

data.themes.forEach(theme => {
    let tmpTheme = JSON.parse(fs.readFileSync(`${data.dir.fileDir}/${theme}${data.fileExtension}`));
    data.themeImages.push(`img:${tmpTheme.config?.thumbNail ? tmpTheme.config.thumbNail: tmpTheme.config.wallpaper}`);
});

// functions
function buildConfFile(confData) {
    let finalFileData = "";

    confData.data.forEach(item => {
        finalFileData += `\$${item[0]} = ${item[1]} \n`;
    });

    return finalFileData;
}

function buildCssFile(cssData) {
    let finalFileData = "";

    cssData.data.forEach(item => {
        finalFileData += `${cssData.config.def} ${item[0]} ${item[1]};\n`;
    });

    return finalFileData;
}


function buildKittyFile(kittyData) {
    let finalFileData = "";

    kittyData.data.forEach(item => {
        finalFileData += `${item[0]}\t${item[1]}\n`;
    });

    return finalFileData;
}

// run function
async function run() {
    // failsafe incase im a muppet
    if (!data.themes.includes(data.choice))
        if (!data.themeImages.includes(data.choice))
            data.choice = (data.themes.includes(data.defaultThemeName)) ? data.defaultThemeName : data.themes[0];
        else
            data.choice = data.themes[data.themeImages.indexOf(data.choice)];
    
    data.themeData = JSON.parse(fs.readFileSync(`${data.dir.fileDir}/${data.choice}${data.fileExtension}`)); 

    // write data
    fs.writeFileSync(data.dir.confDir, buildConfFile(data.themeData.conf), 'utf8');
    fs.writeFileSync(data.dir.cssDir, buildCssFile(data.themeData.css), 'utf8');
    fs.writeFileSync(data.dir.kittyDir, buildKittyFile(data.themeData.kitty), 'utf8');

    // wallpaper command
    await exec(loadWallpaper(data.themeData.config.wallpaper), async (error, stdout, stderr) => {if (error) console.log(error)});
    // update command
    await exec(data.themeData.config.updateCommand, async (error, stdout, stderr) => {if (error) console.log(error)});

    console.log(data.choice);
}

// async function to edit files
async function build() {
    if(data.choice == undefined) await exec(`sh ${data.dir.baseDir}scripts/wofiThemeDisplay.sh '${data.themeImages.join(" ")}' '${data.themes.join(" ")}'`, async (error, stdout, stderr) => {
        // extract choice
        data.choice = stdout.substring(0, stdout.length - 1);

        await run();
        });
    else await run();
}

// begin
build();
