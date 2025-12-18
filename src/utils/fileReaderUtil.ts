export type FileReaderCallback = (content: string) => void;
export type FileReaderErrorCallback = (error: ProgressEvent<FileReader>) => void;

export const fileReaderUtil = (file: File, onLoadCallback: FileReaderCallback, onErrorCallback: FileReaderErrorCallback): void => {
  const reader = new FileReader();

  // Set up the onload callback
  reader.onload = (event: ProgressEvent<FileReader>) => {
    const result = event.target?.result;

    if (result !== undefined && typeof result === 'string') {
      onLoadCallback(result); // Pass the result to the callback
    } else {
      const mockErrorEvent = {
        ...event,
        type: 'error',
      } as ProgressEvent<FileReader>;

      onErrorCallback(mockErrorEvent);
    }
  };

  // Set up the onerror callback
  reader.onerror = (error: ProgressEvent<FileReader>) => {
    if (onErrorCallback) {
      onErrorCallback(error); // Pass the error to the callback
    }
  };

  // Always read the file as Data URL
  reader.readAsDataURL(file);
};
