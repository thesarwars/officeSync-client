export interface Base64File {
  fileName: string;
  contentType: string;
  base64Data: string;
}

export const fileToBase64 = (file: File): Promise<Base64File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result as string;
      // btoa or data URL format: data:[<mediatype>][;base64],<data>
      const base64Data = base64String.split(",")[1];
      resolve({
        fileName: file.name,
        contentType: file.type,
        base64Data,
      });
    };
    reader.onerror = (error) => reject(error);
  });
};
