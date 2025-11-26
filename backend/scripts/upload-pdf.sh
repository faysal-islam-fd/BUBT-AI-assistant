#!/bin/bash

# Script to upload a PDF to the embedding endpoint
# Usage: ./upload-pdf.sh /path/to/file.pdf

if [ -z "$1" ]; then
    echo "Usage: ./upload-pdf.sh /path/to/file.pdf"
    exit 1
fi

PDF_PATH=$1

if [ ! -f "$PDF_PATH" ]; then
    echo "Error: File not found: $PDF_PATH"
    exit 1
fi

echo "Uploading $PDF_PATH..."
curl -X POST http://localhost:5000/api/embed/embed-data \
  -F "pdf=@$PDF_PATH"

echo ""
echo "Done!"

