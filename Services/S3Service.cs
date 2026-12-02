using Amazon;
using Amazon.S3;
using Amazon.S3.Model;

public class S3Service
{
    private readonly IAmazonS3 _s3Client;
    private readonly string _bucketName;

    public S3Service(IConfiguration config)
    {
        var accessKey = config["AWS_ACCESS_KEY"];
        var secretKey = config["AWS_SECRET_KEY"];
        var region = config["AWS_REGION"];
        _bucketName = config["AWS_BUCKET_NAME"] ?? throw new ArgumentNullException(nameof(config), "AWS_BUCKET_NAME is not configured");

        _s3Client = new AmazonS3Client(
            accessKey,
            secretKey,
            RegionEndpoint.GetBySystemName(region)
        );
    }

    public async Task<string> UploadFileAsync(IFormFile file, string folder)
    {
        var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
        var key = $"{folder}/{fileName}";

        using var stream = file.OpenReadStream();

        var request = new PutObjectRequest
        {
            BucketName = _bucketName,
            Key = key,
            InputStream = stream,
            ContentType = file.ContentType
        };

        await _s3Client.PutObjectAsync(request);

        return $"https://{_bucketName}.s3.amazonaws.com/{key}";
    }
}
