# mesh,skeleton -> xml
src=$1; out=$2; m=$3; mkdir -p $out/$m; cd $out/$m
OgreXMLConverter -q $src/$m.mesh $out/$m/$m.mesh.xml >/dev/null 2>&1
sk=$(grep -o 'skeletonlink name="[^"]*"' $m.mesh.xml | cut -d'"' -f2)
f=$(ls $src | grep -ix "$sk" | head -1); [ -n "$f" ] && OgreXMLConverter -q $src/$f $out/$m/$m.skeleton.xml >/dev/null 2>&1
echo "$m sk=$sk f=$f verts=$(grep -o 'vertexcount="[0-9]*"' $m.mesh.xml|tr '\n' ' ') mats=$(grep -o 'material="[^"]*"' $m.mesh.xml|tr '\n' ' ') bones=$(grep -c '<bone id' $m.skeleton.xml 2>/dev/null) anims=$(grep -o '<animation name="[^"]*" length="[0-9.]*"' $m.skeleton.xml 2>/dev/null|sed 's/<animation name=//;s/length=//'|tr '\n' ';')"
