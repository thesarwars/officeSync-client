const fs = require('fs');
const path = require('path');

const dir = 'c:\\My-Work\\Elegant-IT\\OfficeSync-Client-main\\public\\assets\\iconLibrary';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));

files.forEach(file => {
    const filePath = path.join(dir, file);
    const fileName = path.parse(file).name;
    let content = fs.readFileSync(filePath, 'utf8');

    // Update component name and props
    const componentName = `${fileName}SVGComponent`;
    
    // Replace const SVGComponent = (props) => ( or const SVGComponent = props => (
    content = content.replace(
        /const SVGComponent = \(?props\)? => \(/,
        `const ${componentName} = ({\n  color,\n  ...props\n}: React.SVGProps<SVGSVGElement> & { color?: string }) => (`
    );
    
    // Update export
    content = content.replace(/export default SVGComponent;/, `export default ${componentName};`);

    // Update stroke color: replace any hex stroke color with dynamic color
    // This covers both #71717A and #09090B etc.
    content = content.replace(/stroke="#[A-Fa-f0-9]{6}"/g, 'stroke={color || "#71717A"}');

    const newFilePath = path.join(dir, `${fileName}.tsx`);
    fs.writeFileSync(newFilePath, content);
    fs.unlinkSync(filePath);
    console.log(`Converted ${file} to ${fileName}.tsx`);
});
