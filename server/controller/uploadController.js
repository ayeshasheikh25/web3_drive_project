import { pinata } from "../config/pinata.js";

export async function uploadFile(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please select a file." });
    }
    console.log("files", req.files);
    const uploadResults = [];

    for (const file of req.files) {
      const fileInstance = new File([file.buffer], file.originalname, {
        type: file.mimetype,
      });
      console.log(file);
      const result = await pinata.upload.public.file(fileInstance);
      const url = await pinata.gateways.public.convert(result.cid);

      console.log("result", result);
      console.log("url", url);
      uploadResults.push({
        name: result.name,
        cid: result.cid,
        url,
        mimetype: file.mimetype,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      });
    }
    console.log(uploadResults);
    return res.status(200).json({
      message: "All files uploaded successfully!",
      uploadedFiles: uploadResults,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "File upload failed.",
    });
  }
}

export async function fetchData(req, res) {
  try {
    const [...urlList] = req.body;
    console.log("url", urlList);
    if (urlList.length <= 0) {
      return res
        .status(400)
        .json({ message: "Invalid URL array sequence payload." });
    }
    const result = [];

    for (const url of urlList) {
      try {
        const cid = url.includes("/ipfs/") ? url.split("/ipfs/")[1] : url;

        const pinataResponse = await pinata.files.public.list().cid(cid);

        pinataResponse.files.forEach((file) => {
          const objData = {
            cid: cid,
            name: file.name,
            size: (file.size / 1024 / 1024).toFixed(2),
            mimetype: file.mime_type,
            url: url,
            createdAt: new Date(file.created_at).toDateString(),
          };
          result.push(objData);
        });
        console.log("result", result);
      } catch (err) {
        console.error(
          `Error fetching individual meta for item: ${urlList}`,
          err.message,
        );
      }
    }

    return res.status(200).json({
      message: "Metadata fetched.",
      files: result,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server Error" });
  }
}

export async function deleteFile(req, res) {
  try {
    const { cid } = req.params;
    const response = await pinata.files.public.list().cid(cid);
    const file = response.files[0];

    if (!file) {
      return res.status(404).json({
        message: "File not found on Pinata.",
      });
    }
    await pinata.files.public.delete([file.id]);
    return res.status(200).json({
      message: "File deleted from Pinata successfully.",
      cid,
    });
  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
}
