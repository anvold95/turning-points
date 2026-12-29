# every New York model: Blender -> m/ny_<name>.glb
cd "$(dirname "$0")"; for n in ${@:-arch row1 row2 ten1 ten2 ten3 ten4 loft judson fifth esb wtc cab hydrant subway cart mail lamp signal bench chess basket news steam bikes}; do timeout 400 python3.11 nyc.py $n > /tmp/ny_$n.log 2>&1; [ -f ../m/_raw_ny_$n.glb ] && (cd .. && GT=/tmp/gt/ node tools/pack_glb.mjs m/_raw_ny_$n.glb ny_$n | tail -1) || { echo "FAIL $n"; grep -i "error" /tmp/ny_$n.log | tail -2; }; done
# the small things (hydrant mail bench news basket chess lamp, and stand tables in Jerusalem) now come from blender/dig_props.py, packed with KEEP=.5
# the taxi and the other car: blender/cars.py cab|car   (the bus and the radio van in Jerusalem: bus|van)
