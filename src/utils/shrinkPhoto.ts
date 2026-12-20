const MAX_SIZE = 1200; // pixels on the longest side: plenty for the menu cards

// Phone photos are often several MB. This redraws them smaller, as a JPEG,
// so the menu loads fast. Throws if the file isn't a picture the browser can open.
export async function shrinkPhoto(file: File): Promise<Blob> {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIZE / Math.max(picture.width, picture.height)); // never enlarge

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);

    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser can't resize photos.");
    context.fillStyle = "white"; // JPEG has no transparency, so see-through areas become white
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error("Couldn't resize the photo."))),
            "image/jpeg",
            0.85
        );
    });
}