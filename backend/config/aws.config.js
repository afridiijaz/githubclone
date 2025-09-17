{
    "Version":"2012-10-17",
    "Statement":[
        {   
            "Effect":"Allow",
            "Principal":{
                "AWS":"arn:aws:iam::594709136579:user/ijazahmad"
            },
            "Action":"s3:*",
            "Resource":[
                "arn:aws:s3:::ajisamplebucket",
                "arn:aws:s3:::ajisamplebucket/*"
            ]
        }
    ]
}

// arn:aws:s3:::mysecondsamplebucket