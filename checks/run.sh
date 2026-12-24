#!/bin/bash
set -eu
mkdir -p build/sim
javac -d build/sim native/{Run,Watch,Fleet,Hull}.java checks/*.java
for cls in Trial Extra Side Collision HullTest; do
 java -ea -cp build/sim lab.aistudio.frostline.$cls
done
sed '/^import android/d;s/setFocusable(true);//' native/Hud.java > build/Hud.java
javac -cp build/sim -d build/sim checks/ui/*.java build/Hud.java
java -ea -Djava.awt.headless=true -cp build/sim lab.aistudio.frostline.UiFlow
java -ea -Djava.awt.headless=true -cp build/sim lab.aistudio.frostline.MapCheck
