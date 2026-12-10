import mongoose, { type InferSchemaType, type Types } from "mongoose";
declare const userSchema: mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
declare const profileSchema: mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
declare const resumeAnalysisSchema: mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: {
        createdAt: true;
        updatedAt: false;
    };
}, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
}, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: {
        createdAt: true;
        updatedAt: false;
    };
}> & Omit<{
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
declare const jobSchema: mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
declare const applicationSchema: mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
declare const paymentSchema: mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
export declare const User: mongoose.Model<any, {}, {}, {}, any, any, any> | mongoose.Model<{
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {
    clerkId: string;
    email: string;
    isPremium: boolean;
    name?: string | null | undefined;
    imageUrl?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & Required<{
    _id: Types.ObjectId;
}>>;
export declare const Profile: mongoose.Model<any, {}, {}, {}, any, any, any> | mongoose.Model<{
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {
    skills: string[];
    userId: Types.ObjectId;
    fullName: string;
    links: {
        github?: string | null | undefined;
        linkedin?: string | null | undefined;
        portfolio?: string | null | undefined;
        website?: string | null | undefined;
    };
    education: Types.DocumentArray<{
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }, {}, {}> & {
        institution: string;
        degree: string;
        isCurrent: boolean;
        fieldOfStudy?: string | null | undefined;
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
    }>;
    experience: Types.DocumentArray<{
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }, {}, {}> & {
        isCurrent: boolean;
        company: string;
        title: string;
        bullets: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        location?: string | null | undefined;
        employmentType?: "full_time" | "part_time" | "internship" | "contract" | "freelance" | null | undefined;
    }>;
    projects: Types.DocumentArray<{
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }, {}, {}> & {
        name: string;
        skills: string[];
        startDate?: string | null | undefined;
        endDate?: string | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
    }>;
    location?: string | null | undefined;
    email?: string | null | undefined;
    headline?: string | null | undefined;
    about?: string | null | undefined;
    phone?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & Required<{
    _id: Types.ObjectId;
}>>;
export declare const ResumeAnalysis: mongoose.Model<any, {}, {}, {}, any, any, any> | mongoose.Model<{
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
}, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
}, {
    id: string;
}, {
    timestamps: {
        createdAt: true;
        updatedAt: false;
    };
}> & Omit<{
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: {
        createdAt: true;
        updatedAt: false;
    };
}, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
}, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: {
        createdAt: true;
        updatedAt: false;
    };
}> & Omit<{
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {
    userId: Types.ObjectId;
    source: "text" | "upload";
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Types.DocumentArray<{
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, Types.Subdocument<mongoose.mongo.ObjectId, unknown, {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }, {}, {}> & {
        title: string;
        category: "strength" | "weakness" | "missing" | "tip";
        detail: string;
        severity: "info" | "low" | "medium" | "high";
    }>;
    fileName?: string | null | undefined;
    extracted?: {
        skills: string[];
        title?: string | null | undefined;
        fullName?: string | null | undefined;
    } | null | undefined;
    createdAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & Required<{
    _id: Types.ObjectId;
}>>;
export declare const Job: mongoose.Model<any, {}, {}, {}, any, any, any> | mongoose.Model<{
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {
    description: string;
    company: string;
    title: string;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    tags: string[];
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    status: "active" | "closed";
    postedAt: NativeDate;
    category?: string | null | undefined;
    experience?: string | null | undefined;
    source?: string | null | undefined;
    externalId?: string | null | undefined;
    applyUrl?: string | null | undefined;
    companyLogo?: string | null | undefined;
    salary?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & Required<{
    _id: Types.ObjectId;
}>>;
export declare const Application: mongoose.Model<any, {}, {}, {}, any, any, any> | mongoose.Model<{
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {
    userId: Types.ObjectId;
    status: "saved" | "applied" | "interview" | "offer" | "rejected";
    jobId: Types.ObjectId;
    appliedAt: NativeDate;
    notes?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & Required<{
    _id: Types.ObjectId;
}>>;
export declare const Payment: mongoose.Model<any, {}, {}, {}, any, any, any> | mongoose.Model<{
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {
    userId: Types.ObjectId;
    status: "created" | "paid" | "failed";
    razorpayOrderId: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & Required<{
    _id: Types.ObjectId;
}>>;
export type UserDoc = InferSchemaType<typeof userSchema> & {
    _id: Types.ObjectId;
};
export type ProfileDoc = InferSchemaType<typeof profileSchema> & {
    _id: Types.ObjectId;
};
export type ResumeAnalysisDoc = InferSchemaType<typeof resumeAnalysisSchema> & {
    _id: Types.ObjectId;
};
export type JobDoc = InferSchemaType<typeof jobSchema> & {
    _id: Types.ObjectId;
};
export type ApplicationDoc = InferSchemaType<typeof applicationSchema> & {
    _id: Types.ObjectId;
};
export type PaymentDoc = InferSchemaType<typeof paymentSchema> & {
    _id: Types.ObjectId;
};
export {};
//# sourceMappingURL=schemas.d.ts.map