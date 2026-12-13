#!/bin/sh


cd ../frontend/public/images/cards/

for folder in legacy set en-EN es-ES fr-FR pt-PT
do
    cd "$folder"
    for image in $(find . -type f -name '*.jpg' -print)
    do
        filename=$(basename "$image" .jpg).avif
        avifenc -q 70 -s 6 "$image" "$filename" > /dev/null 2>&1 &
    done
    cd ..
done
