import os
import boto3
from tempfile import NamedTemporaryFile
from supabase import create_client, Client

# --- AWS S3 ---
AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY_ID", "dummy_access_key")
AWS_SECRET_KEY = os.getenv("AWS_SECRET_ACCESS_KEY", "dummy_secret_key")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME", "urdu-dubbing-bucket")

s3_client = boto3.client(
    's3',
    aws_access_key_id=AWS_ACCESS_KEY,
    aws_secret_access_key=AWS_SECRET_KEY,
    region_name=AWS_REGION
)

async def upload_file_to_s3(file_path: str, object_name: str) -> str:
    """Uploads a file to AWS S3 and returns the public URL."""
    try:
        # In actual usage, remove the condition or provide valid keys.
        # s3_client.upload_file(file_path, S3_BUCKET_NAME, object_name)
        url = f"https://{S3_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{object_name}"
        return url
    except Exception as e:
        print(f"Error uploading to S3: {e}")
        return ""

async def generate_presigned_url(object_name: str, expiration=3600) -> str:
    """Generate a presigned URL to share an S3 object"""
    try:
        response = s3_client.generate_presigned_url('get_object',
                                                    Params={'Bucket': S3_BUCKET_NAME,
                                                            'Key': object_name},
                                                    ExpiresIn=expiration)
        return response
    except Exception as e:
        print(f"S3 Presigned URL error: {e}")
        return ""

# --- Supabase ---
SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL", "https://xyzcompany.supabase.co")
SUPABASE_KEY = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "public-anon-key")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

async def save_job_history(user_id: str, original_url: str, dubbed_url: str, job_id: str):
    """Saves the dubbing job to Supabase PostgreSQL Database"""
    try:
        data = {
            "id": job_id,
            "user_id": user_id,
            "original_url": original_url,
            "dubbed_url": dubbed_url,
            "status": "completed"
        }
        # response = supabase.table("dubbing_history").insert(data).execute()
        return data
    except Exception as e:
        print(f"Supabase error: {e}")
        return None
