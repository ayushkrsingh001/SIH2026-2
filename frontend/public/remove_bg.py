from PIL import Image
import math

def remove_background(input_path, output_path, tolerance=30, feather=40):
    img = Image.open(input_path).convert("RGBA")
    datas = img.getdata()
    
    newData = []
    # Background color is assumed to be white or near-white.
    bg_color = (255, 255, 255)
    
    for item in datas:
        r, g, b, a = item
        # Calculate Euclidean distance from white
        distance = math.sqrt((r - bg_color[0])**2 + (g - bg_color[1])**2 + (b - bg_color[2])**2)
        
        if distance < tolerance:
            # If it's very close to white, make it completely transparent
            newData.append((r, g, b, 0))
        elif distance < tolerance + feather:
            # Soft edge (anti-aliasing)
            alpha = int(((distance - tolerance) / feather) * 255)
            newData.append((r, g, b, alpha))
        else:
            newData.append(item)
            
    img.putdata(newData)
    img.save(output_path, "PNG")

remove_background("main_logo.png", "main_logo_transparent.png")
