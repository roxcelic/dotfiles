images=$1
text=$2
options="text images(POSSIBLE_BUG_WITH_REPEATED_WALLPAPERS)"

CHOICES() {
  for one_thing in $options; do
    echo "$one_thing"
  done
}

ITEMSPictures() {
  for one_thing in $images; do
    echo "$one_thing"
  done
}


ITEMSText() {
  for one_thing in $text; do
    echo "$one_thing"
  done
}

CHOICE=$(CHOICES | wofi --show dmenu --prompt "theme display style:" -n -I --columns=2 --width=800 --height=400)

if [ $CHOICE == "images(POSSIBLE_BUG_WITH_REPEATED_WALLPAPERS)" ]; then
  CHOICE=$(ITEMSPictures | wofi -c ~/.config/wofi/wallpaper --show dmenu --prompt "Select Wallpaper:" -n -I)
else 
  CHOICE=$(ITEMSText | wofi --show dmenu --prompt "Select Wallpaper:" -n -I --columns=3 --width=800 --height=400)
fi

if [ -n "$CHOICE" ]; then
  echo "$CHOICE"
fi