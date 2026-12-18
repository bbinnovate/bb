"use client";
import { useEffect, useState, ChangeEvent } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import ContactButton from "../ContactButton";
import Button from "../Button";
import PerformanceMarketingQuestions, {
  emptyPMAnswers,
  isPerformanceMarketingJob,
  toPMPayload,
  validatePMAnswers,
  type PMAnswers,
  type PMErrors,
} from "./PerformanceMarketingQuestions";
import type { ServerCareer, ServerCareerCategory } from "@/lib/server-data";

interface CareerCategory extends ServerCareerCategory {}

interface Career extends ServerCareer {}




type InputValues = {
  ticketName: string;
  email: string;
  phone: string;
  cv: string;
  portfolio: string;
  message: string;
};

function renderEditorJsHTML(data: unknown) {
  // Type guard to check if data has blocks array
  if (
    !data ||
    typeof data !== "object" ||
    !("blocks" in data) ||
    !Array.isArray((data as { blocks?: unknown[] }).blocks)
  ) {
    return "";
  }

  const typedData = data as { blocks: Array<Record<string, unknown>> };

  return typedData.blocks
    .map((block: Record<string, unknown>) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const blockData = block.data as Record<string, any>;
      switch (block.type) {
        // Header
        case "header":
          return `<h${blockData.level} class="my-2 font-bold">${blockData.text}</h${blockData.level}>`;

        // Paragraph
        case "paragraph":
          return `<p class="my-2.5">${blockData.text}</p>`;

        // List (ordered or unordered)
        case "list":
          const Tag = blockData.style === "ordered" ? "ol" : "ul";
          return `<${Tag} class="list-inside my-2 pl-1 ${
            Tag === "ol" ? "list-decimal" : "list-disc"
          }">${blockData.items
            .map((item: Record<string, unknown>) => {
              // Some Editor.js versions use 'content', others 'text'
              const text = item.content || item.text || "";
              return `<li>${text}</li>`;
            })
            .join("")}</${Tag}>`; 

        // Checklist
        case "checklist":
          return `<ul class="my-2 space-y-1">${blockData.items
            .map((item: Record<string, unknown>, i: number) => {
              const text = item.content || item.text || "";
              return `<li class="flex items-center gap-2">
                        <input id="check-${i}" type="checkbox" ${
                item.checked ? "checked" : ""
              }/>
                        <label for="check-${i}" class="cursor-pointer">${text}</label>
                      </li>`;
            })
            .join("")}</ul>`;

        // Image
        case "image":
          return `<figure class="my-3">
                    <img src="${blockData.file?.url || ""}" alt="${
            blockData.caption || ""
          }" class="rounded-xl w-full"/>
                    ${
                      blockData.caption
                        ? `<figcaption class="text-center text-sm text-gray-500 mt-2">${blockData.caption}</figcaption>`
                        : ""
                    }
                  </figure>`;

        // Embed (YouTube, etc.)
        case "embed":
          return `<div class="my-3">
                    <iframe width="100%" height="400" src="${
                      blockData.embed || ""
                    }" frameborder="0" allowfullscreen></iframe>
                  </div>`;

        // Raw HTML
        case "raw":
          return blockData.html || "";

        // Default fallback
        default:
          return "";
      }
    })
    .join("");
}

type SecondSectionProps = {
  initialJobs?: Career[];
  initialCategories?: CareerCategory[];
};

const SecondSection = ({
  initialJobs = [],
  initialCategories = [],
}: SecondSectionProps) => {
const router = useRouter();
const sortedInitialJobs = [...initialJobs].sort((a, b) => {
  const getTimestampInSeconds = (time: any) => {
    if (!time) return 0;
    if (typeof time.toMillis === "function") return time.toMillis() / 1000;
    if (typeof time.toDate === "function") return time.toDate().getTime() / 1000;
    if (time.seconds !== undefined && time.seconds !== null) {
      const ns = time.nanoseconds !== undefined && time.nanoseconds !== null ? time.nanoseconds / 1000000000 : 0;
      return time.seconds + ns;
    }
    const parsed = new Date(time).getTime();
    return isNaN(parsed) ? 0 : parsed / 1000;
  };
  const getEffectiveTime = (job: any) => {
    const updatedTime = getTimestampInSeconds(job.updatedAt);
    const postedTime = getTimestampInSeconds(job.postedAt);
    return Math.max(updatedTime, postedTime);
  };
  return getEffectiveTime(b) - getEffectiveTime(a);
});

const [jobs, setJobs] = useState<Career[]>(sortedInitialJobs);
const [categories, setCategories] = useState<CareerCategory[]>(initialCategories);
const [activeJob, setActiveJob] = useState<Career | null>(
  sortedInitialJobs.length > 0 ? sortedInitialJobs[0] : null
);

  const [isFlipped, setIsFlipped] = useState(false);
  const [focusedInput, setFocusedInput] = useState<keyof InputValues | "">("");
  const [inputValues, setInputValues] = useState<InputValues>({
    ticketName: "",
    email: "",
    phone: "",
    cv: "",
    portfolio: "",
    message: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvFileName, setCvFileName] = useState<string>("");
  const [selected, setSelected] = useState("");
  const [errors, setErrors] = useState({
    ticketName: "",
    email: "",
    phone: "",
    cv: "",
    portfolio: "",
    message: "",
    availability: "",
  });
  const [pmAnswers, setPmAnswers] = useState<PMAnswers>(emptyPMAnswers);
  const [pmErrors, setPmErrors] = useState<PMErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  // Validation functions
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string): boolean => {
  // Remove spaces, dashes, brackets etc before checking
  const cleanedPhone = phone.replace(/[^0-9]/g, "");

  // Must be exactly 10 digits and start with 6-9
  const phoneRegex = /^[6-9][0-9]{9}$/;

  return phoneRegex.test(cleanedPhone);
};

useEffect(() => {
  if (jobs.length > 0 && !activeJob) {
    setActiveJob(jobs[0]);
  }
}, [jobs]);


useEffect(() => {
  if (initialCategories.length > 0) return;

  const fetchCategories = async () => {
    try {
      const snapshot = await getDocs(
        query(
          collection(db, "careerCategories"),
          orderBy("position", "asc")
        )
      );

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as CareerCategory[];

      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  fetchCategories();
}, [initialCategories.length]);


  const validateURL = (url: string): boolean => {
    if (!url) return true;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const validateField = (name: string, value: string | File | null): string => {
    switch (name) {
      case "ticketName":
        if (!value || (typeof value === "string" && !value.trim()))
          return "Name is required";
        if (typeof value === "string" && value.trim().length < 2)
          return "Name must be at least 2 characters";
        if (
    typeof value === "string" &&
    !/^[A-Za-z\s]+$/.test(value.trim())
  )
    return "Name can contain only letters (no numbers or special characters)";
        return "";
      case "email":
        if (!value || (typeof value === "string" && !value.trim()))
          return "Email is required";
        if (typeof value === "string" && !validateEmail(value))
          return "Please enter a valid email";
        return "";
      case "phone":
        if (!value || (typeof value === "string" && !value.trim()))
          return "Phone number is required";
        if (typeof value === "string" && !validatePhone(value))
          return "Please enter a valid phone number";
        return "";
      case "cv":
        if (!cvFile) return "CV/Resume is required";
        return "";
      case "portfolio":
        if (typeof value === "string" && value.trim() && !validateURL(value))
          return "Please enter a valid URL";
        return "";
      case "message":
        if (!value || (typeof value === "string" && !value.trim()))
          return "Message is required";
        if (typeof value === "string" && value.trim().length < 10)
          return "Message must be at least 10 characters";
        return "";
      case "availability":
        if (!selected) return "Please select your availability";
        return "";
      default:
        return "";
    }
  };

  useEffect(() => {
    if (initialJobs.length > 0) return;

    const fetchCareers = async () => {
  try {
    const q = query(collection(db, "careers"), orderBy("postedAt", "desc"));
    const snapshot = await getDocs(q);

const careersData: Career[] = snapshot.docs
  .map((doc) => {
    const data = doc.data() as Omit<
      Career,
      "id" | "tag" | "details"
    >;

    return {
      id: doc.id,
      ...data,
      tag: data.isImmediate ? "Immediate" : "",
      details: data.description,
    };
  })

.filter((career: any) => {

  // Explicitly hide drafts
  if (career.status === "draft") {
    return false;
  }

  // Published jobs
  if (
    career.status === "published" ||
    career.status === "live"
  ) {
    return true;
  }

  // Scheduled jobs
  if (
    career.status === "scheduled" &&
    career.scheduledAt
  ) {
    const scheduledDate =
      typeof career.scheduledAt.toDate === "function"
        ? career.scheduledAt.toDate()
        : new Date(career.scheduledAt);

    return scheduledDate <= new Date();
  }

  // Old jobs without status
  if (
    career.status === undefined ||
    career.status === null ||
    career.status === ""
  ) {
    return true;
  }

  return false;
});

// ⭐ Sort by effective last updated timestamp
careersData.sort((a, b) => {
  const getTimestampInSeconds = (time: any) => {
    if (!time) return 0;
    if (typeof time.toMillis === "function") return time.toMillis() / 1000;
    if (typeof time.toDate === "function") return time.toDate().getTime() / 1000;
    if (time.seconds !== undefined && time.seconds !== null) {
      const ns = time.nanoseconds !== undefined && time.nanoseconds !== null ? time.nanoseconds / 1000000000 : 0;
      return time.seconds + ns;
    }
    const parsed = new Date(time).getTime();
    return isNaN(parsed) ? 0 : parsed / 1000;
  };
  const getEffectiveTime = (job: any) => {
    const updatedTime = getTimestampInSeconds(job.updatedAt);
    const postedTime = getTimestampInSeconds(job.postedAt);
    return Math.max(updatedTime, postedTime);
  };
  return getEffectiveTime(b) - getEffectiveTime(a);
});

setJobs(careersData);


  } catch (err) {
    console.error("Error fetching careers:", err);
  }
};


    fetchCareers();
  }, [initialJobs.length]);

  const handleFocus = (field: keyof InputValues) => setFocusedInput(field);
  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFocusedInput("");

    // Validate on blur
    const field = e.target.name as keyof InputValues;
    const value = inputValues[field];
    const error = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  // ✅ Types the event correctly
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    // ✅ Type assertion ensures 'name' is a valid key of inputValues
    setInputValues((prev) => ({ ...prev, [name as keyof InputValues]: value }));

    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Handle file upload for CV
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          cv: "File size should be less than 5MB",
        }));
        return;
      }

      // Check file type (PDF, DOC, DOCX, images)
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        // "image/jpeg",
        // "image/jpg",
        // "image/png",
      ]; 

      if (!allowedTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          cv: "Please upload a PDF, DOC, DOCX",
        }));
        return;
      }

      setCvFile(file);
      setCvFileName(file.name);
      // Clear error when valid file is selected
      setErrors((prev) => ({ ...prev, cv: "" }));
    }
  };

  // 🔥 Helper function to decide icon color
  const getIconColor = (field: keyof InputValues) => {
    if (focusedInput === field) return "#FAB31E";

    // ✅ If CV file is uploaded, keep icon yellow
    if (field === "cv" && cvFile) return "#FAB31E";

    // ✅ For normal text fields
    return inputValues[field].trim() !== "" ? "#FAB31E" : "#ABABAB";
  };

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (isSubmitting) return;

  const newErrors = {
    ticketName: validateField("ticketName", inputValues.ticketName),
    email: validateField("email", inputValues.email),
    phone: validateField("phone", inputValues.phone),
    cv: validateField("cv", cvFile),
    portfolio: validateField("portfolio", inputValues.portfolio),
    message: validateField("message", inputValues.message),
    availability: validateField("availability", selected),
  };

  setErrors(newErrors);

  const isPMJob = isPerformanceMarketingJob(activeJob);
  const newPmErrors = isPMJob ? validatePMAnswers(pmAnswers) : {};
  setPmErrors(newPmErrors);

  if (
    Object.values(newErrors).some(Boolean) ||
    Object.values(newPmErrors).some(Boolean)
  )
    return;

  setIsSubmitting(true);

  try {
    let cvData = null;

    if (cvFile) {
      const base64 = await fileToBase64(cvFile);
      cvData = {
        filename: cvFile.name,
        data: base64,
        type: cvFile.type,
        size: cvFile.size,
      };
    }

    const response = await fetch("/api/career", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ticketName: inputValues.ticketName,
        email: inputValues.email,
        phone: inputValues.phone,
        cv: cvData,
        portfolio: inputValues.portfolio,
        message: inputValues.message,
        jobTitle: activeJob?.title ?? "",
        availability: selected,
        ...(isPMJob ? { performanceMarketing: toPMPayload(pmAnswers) } : {}),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to submit application");
    }

    setSubmitStatus("success");

    // 🔥 IMMEDIATE NAVIGATION — NO FLIP
    router.replace("/thank-you");
    return;

  } catch (error) {
    console.error("Application submission error:", error);
  } finally {
    setIsSubmitting(false);
  }
};

  

useEffect(() => {
  if (jobs.length > 0 && !activeJob) {
    setActiveJob(jobs[0]);
  }
}, [jobs]);




// useEffect(() => {
//   if (submitStatus === "success") {
//     const timer = setTimeout(() => {
//       // reset everything
//       setStep(0);
//       setSubmitStatus("idle");
//       setInputValues({
//         ticketName: "",
//         email: "",
//         phone: "",
//         cv: "",
//         portfolio: "",
//         message: "",
//       });
//       setCvFile(null);
//       setCvFileName("");
//       setSelected("");
//       setErrors({
//         ticketName: "",
//         email: "",
//         phone: "",
//         cv: "",
//         portfolio: "",
//         message: "",
//         availability: "",
//       });
//     }, 10000); // ⏱️ 10 seconds

//     return () => clearTimeout(timer);
//   }
// }, [submitStatus]);


const groupedCareers = categories.map((cat) => ({
  ...cat,
  jobs: jobs.filter(
    (job) => job.category === cat.slug
  ),
}));

  const svgs = {
    ticketName: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={getIconColor("ticketName")}
      >
        <path
          d="M11.8295 11.5609C13.4177 11.5609 14.7928 10.9913 15.9167 9.86735C17.0403 8.74364 17.6101 7.3687 17.6101 5.78026C17.6101 4.19237 17.0405 2.81726 15.9166 1.69317C14.7927 0.56964 13.4175 0 11.8295 0C10.241 0 8.86609 0.56964 7.74237 1.69336C6.61865 2.81707 6.04883 4.19219 6.04883 5.78026C6.04883 7.3687 6.61865 8.74382 7.74237 9.86753C8.86646 10.9911 10.2416 11.5609 11.8295 11.5609ZM8.737 2.6878C9.59924 1.82556 10.6107 1.40643 11.8295 1.40643C13.048 1.40643 14.0597 1.82556 14.9221 2.6878C15.7844 3.55023 16.2037 4.56188 16.2037 5.78026C16.2037 6.99901 15.7844 8.01048 14.9221 8.87291C14.0597 9.73533 13.048 10.1545 11.8295 10.1545C10.6111 10.1545 9.59961 9.73515 8.737 8.87291C7.87457 8.01067 7.45526 6.99901 7.45526 5.78026C7.45526 4.56188 7.87457 3.55023 8.737 2.6878Z"
          fill={getIconColor("ticketName")}
        />
        <path
          d="M21.9435 18.4548C21.9111 17.9871 21.8456 17.477 21.7491 16.9383C21.6517 16.3956 21.5262 15.8825 21.3761 15.4136C21.2208 14.9289 21.0101 14.4503 20.7491 13.9916C20.4787 13.5155 20.1608 13.101 19.8041 12.7599C19.4312 12.403 18.9745 12.1161 18.4464 11.9068C17.9202 11.6986 17.337 11.5931 16.7131 11.5931C16.4681 11.5931 16.2312 11.6936 15.7736 11.9916C15.492 12.1752 15.1626 12.3876 14.7949 12.6225C14.4805 12.8229 14.0546 13.0105 13.5286 13.1805C13.0153 13.3465 12.4942 13.4308 11.9797 13.4308C11.4655 13.4308 10.9444 13.3465 10.4308 13.1805C9.90527 13.0107 9.47919 12.823 9.16534 12.6227C8.80115 12.39 8.47156 12.1776 8.18573 11.9914C7.72852 11.6935 7.49158 11.5929 7.24658 11.5929C6.62256 11.5929 6.03955 11.6986 5.51349 11.907C4.98578 12.1159 4.52893 12.4028 4.15558 12.76C3.79889 13.1014 3.48102 13.5157 3.21075 13.9916C2.9502 14.4503 2.73926 14.9287 2.58398 15.4138C2.43402 15.8827 2.30859 16.3956 2.21118 16.9383C2.1145 17.4763 2.04913 17.9866 2.01672 18.4553C1.98486 18.9137 1.96875 19.3906 1.96875 19.8726C1.96875 21.1254 2.367 22.1396 3.15234 22.8876C3.92798 23.6257 4.9541 24 6.20233 24H17.7585C19.0063 24 20.0325 23.6257 20.8083 22.8876C21.5938 22.1402 21.9921 21.1256 21.9921 19.8724C21.9919 19.3888 21.9756 18.9118 21.9435 18.4548Z"
          fill={getIconColor("ticketName")}
        />
      </svg>
    ),
    email: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 18"
        fill={getIconColor("email")}
      >
        <path
          d="M21.8906 0.5625H2.10938C0.943922 0.5625 0 1.51228 0 2.67188V15.3281C0 16.4946 0.950859 17.4375 2.10938 17.4375H21.8906C23.0463 17.4375 24 16.4986 24 15.3281V2.67188C24 1.51434 23.0598 0.5625 21.8906 0.5625ZM21.5952 1.96875C21.1642 2.39742 13.7476 9.77499 13.4916 10.0297C13.0931 10.4281 12.5634 10.6475 12 10.6475C11.4366 10.6475 10.9069 10.4281 10.5071 10.0284C10.3349 9.85706 3.00014 2.56097 2.40478 1.96875H21.5952ZM1.40625 15.0419V2.95898L7.48303 9.00375L1.40625 15.0419ZM2.40567 16.0312L8.48006 9.99548L9.51408 11.0241C10.1781 11.6881 11.061 12.0538 12 12.0538C12.939 12.0538 13.8219 11.6881 14.4846 11.0254L15.5199 9.99548L21.5943 16.0312H2.40567ZM22.5938 15.0419L16.517 9.00375L22.5938 2.95898V15.0419Z"
          fill={getIconColor("email")}
        />
      </svg>
    ),
    phone: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={getIconColor("phone")}
      >
        <path
          d="M4.89005 15.9536C7.25722 18.7833 10.1068 21.0112 13.3592 22.5877C14.5975 23.1745 16.2535 23.8707 18.0985 23.9901C18.2129 23.995 18.3223 24 18.4367 24C19.675 24 20.6696 23.5723 21.4802 22.6921C21.4852 22.6871 21.4951 22.6772 21.5001 22.6672C21.7885 22.3191 22.1167 22.0058 22.4599 21.6726C22.6936 21.4488 22.9323 21.2151 23.1611 20.9764C24.2203 19.8724 24.2203 18.47 23.1511 17.4007L20.1623 14.4119C19.6551 13.8848 19.0484 13.6063 18.4118 13.6063C17.7753 13.6063 17.1636 13.8848 16.6414 14.407L14.861 16.1873C14.6969 16.0928 14.5278 16.0083 14.3687 15.9287C14.1698 15.8293 13.9858 15.7348 13.8217 15.6303C12.2004 14.6009 10.7284 13.2582 9.32105 11.5325C8.6099 10.6324 8.13248 9.8765 7.79929 9.10568C8.26676 8.68297 8.70439 8.24037 9.1271 7.80771C9.27629 7.65354 9.43045 7.49938 9.58462 7.34521C10.1217 6.80812 10.4101 6.18649 10.4101 5.55491C10.4101 4.92333 10.1267 4.3017 9.58462 3.76461L8.10264 2.28264C7.92859 2.10858 7.76448 1.93949 7.59539 1.76544C7.26717 1.42727 6.92403 1.07915 6.58586 0.765852C6.07364 0.263572 5.4719 0 4.83534 0C4.20376 0 3.59705 0.263572 3.06493 0.770825L1.20501 2.63075C0.528671 3.30709 0.145745 4.12764 0.0661763 5.0775C-0.0283119 6.26606 0.190503 7.52922 0.757432 9.05595C1.62772 11.4182 2.94061 13.6113 4.89005 15.9536ZM1.2796 5.18193C1.33928 4.52051 1.59291 3.9685 2.07032 3.49109L3.9203 1.64111C4.20874 1.36262 4.52701 1.2184 4.83534 1.2184C5.1387 1.2184 5.44703 1.36262 5.73049 1.65106C6.06369 1.95939 6.37699 2.28264 6.71516 2.62578C6.88425 2.79983 7.0583 2.97389 7.23236 3.15292L8.71433 4.63489C9.02266 4.94322 9.1818 5.25653 9.1818 5.56486C9.1818 5.87319 9.02266 6.18649 8.71433 6.49482C8.56017 6.64898 8.406 6.80812 8.25184 6.96229C7.78934 7.42976 7.35669 7.87236 6.87927 8.29507C6.86933 8.30501 6.86435 8.30999 6.85441 8.31993C6.44164 8.7327 6.50629 9.12557 6.60575 9.42395C6.61073 9.43887 6.6157 9.44882 6.62067 9.46374C7.0036 10.3838 7.53572 11.259 8.36622 12.3034C9.85814 14.1434 11.4296 15.5707 13.1602 16.6697C13.3741 16.809 13.6029 16.9184 13.8167 17.0278C14.0156 17.1272 14.1996 17.2217 14.3637 17.3261C14.3836 17.3361 14.3985 17.346 14.4184 17.356C14.5825 17.4405 14.7417 17.4803 14.9008 17.4803C15.2987 17.4803 15.5573 17.2267 15.6418 17.1421L17.5017 15.2822C17.7902 14.9938 18.1035 14.8396 18.4118 14.8396C18.7898 14.8396 19.0981 15.0734 19.292 15.2822L22.2908 18.276C22.8876 18.8728 22.8826 19.5193 22.2759 20.1509C22.067 20.3746 21.8482 20.5885 21.6145 20.8123C21.2663 21.1504 20.9033 21.4986 20.5751 21.8914C20.0032 22.5081 19.3219 22.7965 18.4416 22.7965C18.3571 22.7965 18.2676 22.7915 18.183 22.7866C16.5519 22.6821 15.0351 22.0456 13.8963 21.5035C10.803 20.0066 8.08773 17.8831 5.83493 15.1877C3.97998 12.9548 2.73174 10.8761 1.90621 8.64816C1.39398 7.28056 1.20003 6.18152 1.2796 5.18193Z"
          fill={getIconColor("phone")}
        />
      </svg>
    ),
    cv: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={getIconColor("cv")}
      >
        <path
          d="M17.4349 10.3894V5.84746C17.4349 5.71746 17.3749 5.59734 17.2899 5.50231L12.1977 0.15509C12.1027 0.0551147 11.9676 0 11.8326 0H3.75915C2.26868 0 1.07812 1.21545 1.07812 2.70611V17.9725C1.07812 19.4632 2.26868 20.6587 3.75915 20.6587H10.1319C11.3373 22.6595 13.5284 24 16.0243 24C19.8158 24 22.9121 20.9187 22.9121 17.1222C22.9173 13.8058 20.5362 11.0347 17.4349 10.3894ZM12.3329 1.7558L15.7492 5.35217H13.5333C12.873 5.35217 12.3329 4.80706 12.3329 4.14678V1.7558ZM3.75915 19.6582C2.82385 19.6582 2.07861 18.9078 2.07861 17.9725V2.70611C2.07861 1.76568 2.82385 1.00049 3.75915 1.00049H11.3324V4.14678C11.3324 5.36224 12.3179 6.35265 13.5333 6.35265H16.4344V10.2592C16.2845 10.2543 16.1643 10.2392 16.0343 10.2392C14.2886 10.2392 12.683 10.9096 11.4725 11.9601H5.11981C4.8446 11.9601 4.61956 12.1851 4.61956 12.4601C4.61956 12.7353 4.8446 12.9604 5.11981 12.9604H10.5421C10.1869 13.4606 9.89171 13.9609 9.66173 14.5111H5.11981C4.8446 14.5111 4.61956 14.7361 4.61956 15.0113C4.61956 15.2864 4.8446 15.5116 5.11981 15.5116H9.33654C9.21148 16.0118 9.14647 16.567 9.14647 17.1222C9.14647 18.0225 9.32152 18.9129 9.63665 19.6633H3.75915V19.6582ZM16.0294 23.0046C12.7881 23.0046 10.1519 20.3684 10.1519 17.1271C10.1519 13.8858 12.7829 11.2496 16.0294 11.2496C19.2757 11.2496 21.9067 13.8858 21.9067 17.1271C21.9067 20.3684 19.2707 23.0046 16.0294 23.0046Z"
          fill={getIconColor("cv")}
        />
        <path
          d="M5.11938 10.4544H10.1865C10.4617 10.4544 10.6867 10.2292 10.6867 9.95416C10.6867 9.67895 10.4617 9.45392 10.1865 9.45392H5.11938C4.84418 9.45392 4.61914 9.67895 4.61914 9.95416C4.61914 10.2292 4.84418 10.4544 5.11938 10.4544Z"
          fill={getIconColor("cv")}
        />
        <path
          d="M16.3836 13.4355C16.2886 13.3355 16.1586 13.2755 16.0185 13.2755C15.8784 13.2755 15.7484 13.3355 15.6534 13.4355L12.7221 16.5818C12.532 16.7819 12.547 17.102 12.7471 17.2871C12.9473 17.4772 13.2723 17.4622 13.4624 17.2622L15.5333 15.0463V20.5085C15.5333 20.7837 15.7583 21.0087 16.0335 21.0087C16.3085 21.0087 16.5338 20.7837 16.5338 20.5085V15.0463L18.5895 17.2622C18.6896 17.3672 18.8196 17.4223 18.9548 17.4223C19.0747 17.4223 19.1948 17.3772 19.2948 17.2871C19.4949 17.0971 19.51 16.7819 19.3199 16.5818L16.3836 13.4355Z"
          fill={getIconColor("cv")}
        />
      </svg>
    ),
    portfolio: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={getIconColor("portfolio")}
      >
        <path
          d="M23.9668 4.53234C23.9668 3.06131 22.9626 1.78758 21.5535 1.43344C21.1313 0.556641 20.2538 0 19.268 0H9.50578C8.56317 0 7.71005 0.517406 7.27092 1.3357H3.23175C1.46911 1.3357 0.0351562 2.7697 0.0351562 4.53234V20.8036C0.0351562 22.5661 1.46906 24 3.23152 24H6.61683C6.81103 24 6.96839 23.8426 6.96839 23.6484C6.96839 23.4543 6.81103 23.2969 6.61683 23.2969H3.23156C1.85677 23.2969 0.738328 22.1784 0.738328 20.8036V8.99203C0.738328 7.61723 1.85677 6.49875 3.23156 6.49875H8.8125C9.65508 6.49875 10.4342 6.91922 10.8966 7.62361L12.172 9.56559C12.7648 10.4685 13.7637 11.0077 14.8439 11.0077H20.7703C22.1451 11.0077 23.2635 12.1261 23.2635 13.5009V20.8036C23.2635 22.1784 22.1451 23.2969 20.7703 23.2969H8.02313C7.82892 23.2969 7.67156 23.4543 7.67156 23.6484C7.67156 23.8426 7.82892 24 8.02313 24H20.7703C22.5328 24 23.9667 22.5661 23.9667 20.8036L23.9668 4.53234ZM0.738234 6.99525V4.53234C0.738234 3.15741 1.85681 2.03883 3.2317 2.03883H7.01738C6.98489 2.20172 6.96839 2.36822 6.96839 2.53734V3.33623H6.01556C4.64278 3.33623 3.52191 4.4325 3.48019 5.79562H3.23156C2.22408 5.79562 1.32455 6.26466 0.738234 6.99525ZM12.7597 9.17967L11.4843 7.23769C10.8915 6.33473 9.89269 5.79562 8.8125 5.79562H4.18331C4.22461 4.8202 5.03048 4.03936 6.01556 4.03936H15.7777C16.7891 4.03936 17.6119 4.86244 17.6119 5.87414V10.3045H14.8439C14.0013 10.3045 13.2222 9.88406 12.7597 9.17967ZM21.8053 10.4775V4.88063C21.8053 4.68647 21.648 4.52906 21.4538 4.52906C21.2595 4.52906 21.1022 4.68647 21.1022 4.88063V10.3218C20.9931 10.3105 20.8824 10.3045 20.7703 10.3045H18.315V5.87414C18.315 4.47473 17.1768 3.33623 15.7777 3.33623H7.67156V2.53734C7.67156 2.28956 7.71989 2.0498 7.81542 1.82423C8.10291 1.14319 8.76642 0.703125 9.50578 0.703125H19.268C20.027 0.703125 20.6974 1.15959 20.9754 1.86525C21.0595 2.08027 21.1022 2.30639 21.1022 2.5373V3.50714C21.1022 3.7013 21.2595 3.8587 21.4538 3.8587C21.648 3.8587 21.8053 3.7013 21.8053 3.50714V2.53734C21.8053 2.44289 21.7995 2.34914 21.7892 2.25609C22.669 2.64952 23.2636 3.53245 23.2636 4.53239V11.5042C22.8881 11.0362 22.384 10.6762 21.8053 10.4775Z"
          fill={getIconColor("portfolio")}
        />
      </svg>
    ),
    message: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={getIconColor("message")}
      >
        <path
          d="M20.1449 1.61725H3.83162C2.12599 1.61725 0.738281 3.00468 0.738281 4.71059V14.694C0.738281 16.3961 2.11995 17.7813 3.82063 17.7873V22.3177L10.3313 17.7873H20.1449C21.8506 17.7873 23.2383 16.3996 23.2383 14.694V4.71059C23.2383 3.00468 21.8506 1.61725 20.1449 1.61725ZM21.9199 14.694C21.9199 15.6726 21.1237 16.469 20.1449 16.469H9.91763L5.13899 19.7943V16.469H3.83162C2.85287 16.469 2.05664 15.6726 2.05664 14.694V4.71059C2.05664 3.7317 2.85287 2.93561 3.83162 2.93561H20.1449C21.1237 2.93561 21.9199 3.7317 21.9199 4.71059V14.694Z"
          fill={getIconColor("message")}
        />
        <path
          d="M6.75977 6.27557H17.2157V7.59393H6.75977V6.27557Z"
          fill={getIconColor("message")}
        />
        <path
          d="M6.75977 9.08807H17.2157V10.4064H6.75977V9.08807Z"
          fill={getIconColor("message")}
        />
        <path
          d="M6.75977 11.9006H17.2157V13.2189H6.75977V11.9006Z"
          fill={getIconColor("message")}
        />
      </svg>
    ),
    immediately: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path
          d="M20.6128 8.34637L20.9286 8.03049L20.9381 8.03996C20.9928 8.09476 21.0578 8.13823 21.1293 8.16789C21.2009 8.19755 21.2775 8.21282 21.355 8.21282C21.4324 8.21282 21.5091 8.19755 21.5807 8.16789C21.6522 8.13823 21.7172 8.09476 21.7719 8.03996L22.2601 7.5518C22.3149 7.49706 22.3584 7.43205 22.388 7.36049C22.4177 7.28894 22.4329 7.21224 22.4329 7.13478C22.4329 7.05732 22.4177 6.98062 22.388 6.90907C22.3584 6.83751 22.3149 6.7725 22.2601 6.71776L20.9802 5.43767C20.8678 5.33048 20.7185 5.27068 20.5632 5.27068C20.408 5.27068 20.2587 5.33048 20.1463 5.43767L19.6582 5.92583C19.6034 5.98057 19.5599 6.04558 19.5302 6.11714C19.5006 6.18869 19.4853 6.26539 19.4853 6.34285C19.4853 6.42031 19.5006 6.49701 19.5302 6.56856C19.5599 6.64012 19.6034 6.70513 19.6582 6.75987L19.6674 6.76912L19.3338 7.10271C18.1936 6.20738 16.8355 5.63195 15.3991 5.43562V4.46502H16.0308C16.2194 4.46483 16.4002 4.38984 16.5335 4.25651C16.6668 4.12318 16.7418 3.94239 16.742 3.75384V2.94946C16.7418 2.7609 16.6668 2.58012 16.5335 2.44679C16.4002 2.31346 16.2194 2.23847 16.0308 2.23828H12.5405C12.3519 2.23848 12.1711 2.31347 12.0378 2.44679C11.9045 2.58012 11.8295 2.7609 11.8293 2.94945V3.75383C11.8295 3.94239 11.9045 4.12317 12.0378 4.2565C12.1711 4.38983 12.3519 4.46482 12.5405 4.46501H13.1726V5.43614C12.7386 5.49397 12.3099 5.58664 11.8908 5.71327C11.7957 5.74231 11.716 5.80795 11.6692 5.89576C11.6225 5.98356 11.6126 6.08634 11.6416 6.18147C11.6706 6.27661 11.7363 6.35631 11.8241 6.40304C11.9119 6.44978 12.0147 6.45972 12.1098 6.43068C13.3715 6.04547 14.7128 6.00203 15.9967 6.30479C17.2807 6.60755 18.4612 7.24568 19.4179 8.15398C20.3745 9.06228 21.0729 10.2082 21.4418 11.4748C21.8107 12.7413 21.8368 14.083 21.5174 15.363C21.1981 16.6429 20.5448 17.8151 19.6242 18.7599C18.7036 19.7048 17.5487 20.3883 16.2775 20.7408C15.0063 21.0932 13.6643 21.102 12.3886 20.7661C11.113 20.4303 9.94927 19.7618 9.01643 18.8291C8.98168 18.794 8.94033 18.7661 8.89477 18.747C8.8492 18.728 8.80031 18.7181 8.75091 18.7179C8.70151 18.7178 8.65258 18.7275 8.60691 18.7463C8.56125 18.7651 8.51976 18.7928 8.48483 18.8278C8.4499 18.8627 8.42221 18.9042 8.40336 18.9498C8.38452 18.9955 8.37488 19.0444 8.375 19.0938C8.37512 19.1432 8.38501 19.1921 8.40408 19.2377C8.42316 19.2833 8.45105 19.3246 8.48616 19.3594C9.97538 20.8504 11.9815 21.7108 14.0882 21.762C16.1949 21.8133 18.2404 21.0516 19.8005 19.6348C21.3605 18.2181 22.3151 16.2551 22.4664 14.1532C22.6176 12.0513 21.9539 9.97188 20.6128 8.34637ZM20.5631 6.08129L21.6166 7.1347L21.3552 7.39635L20.3016 6.34295L20.5631 6.08129ZM20.1976 7.29949L20.3983 7.50018L20.1084 7.79012C20.0418 7.7229 19.973 7.65783 19.9042 7.59292L20.1976 7.29949ZM12.5793 3.71502V2.98827H15.992V3.71502H12.5793ZM13.9226 5.37135V4.46502H14.6491V5.36725C14.5286 5.36196 14.4077 5.35803 14.2858 5.35803C14.1643 5.35803 14.0436 5.36606 13.9226 5.37135Z"
          fill="currentColor"
        />
        <path
          d="M19.157 18.4018C20.4387 17.1162 21.1583 15.3748 21.1582 13.5595C21.1581 11.7441 20.4383 10.0028 19.1566 8.71729C19.1519 8.712 19.1502 8.70516 19.1452 8.70008C19.1401 8.69499 19.1332 8.69337 19.1279 8.68863C17.8428 7.40604 16.1011 6.6861 14.2855 6.68701C13.8729 6.68694 13.4611 6.72377 13.0551 6.79706C13.0066 6.80581 12.9604 6.82402 12.9189 6.85065C12.8775 6.87728 12.8418 6.91181 12.8137 6.95226C12.7856 6.99271 12.7658 7.03829 12.7553 7.0864C12.7449 7.13452 12.744 7.18422 12.7528 7.23267C12.7615 7.28112 12.7797 7.32738 12.8063 7.36879C12.833 7.4102 12.8675 7.44597 12.9079 7.47404C12.9484 7.50211 12.994 7.52194 13.0421 7.5324C13.0902 7.54285 13.1399 7.54373 13.1884 7.53497C13.4273 7.49369 13.6684 7.46656 13.9105 7.45372V8.04035C13.9105 8.1398 13.95 8.23519 14.0204 8.30551C14.0907 8.37584 14.1861 8.41535 14.2855 8.41535C14.385 8.41535 14.4804 8.37584 14.5507 8.30551C14.621 8.23519 14.6605 8.1398 14.6605 8.04035V7.45601C16.0215 7.53821 17.3154 8.07482 18.3351 8.97986L17.9231 9.39185C17.888 9.4266 17.8601 9.46795 17.8411 9.51351C17.822 9.55908 17.8121 9.60797 17.812 9.65737C17.8118 9.70677 17.8215 9.7557 17.8403 9.80137C17.8592 9.84703 17.8868 9.88852 17.9218 9.92345C17.9567 9.95838 17.9982 9.98607 18.0439 10.0049C18.0895 10.0238 18.1385 10.0334 18.1879 10.0333C18.2373 10.0332 18.2861 10.0233 18.3317 10.0042C18.3773 9.98512 18.4186 9.95723 18.4534 9.92213L18.8654 9.51014C19.7704 10.5299 20.307 11.8239 20.3892 13.1849H19.8051C19.7056 13.1849 19.6102 13.2244 19.5399 13.2947C19.4696 13.365 19.4301 13.4604 19.4301 13.5599C19.4301 13.6593 19.4696 13.7547 19.5399 13.8251C19.6102 13.8954 19.7056 13.9349 19.8051 13.9349H20.3892C20.307 15.2958 19.7704 16.5898 18.8654 17.6095L18.4534 17.1974C18.3829 17.1278 18.2878 17.0889 18.1887 17.0891C18.0896 17.0894 17.9947 17.1289 17.9246 17.199C17.8546 17.269 17.8151 17.364 17.8148 17.463C17.8145 17.5621 17.8535 17.6573 17.9231 17.7277L18.3351 18.1398C17.3154 19.0448 16.0215 19.5814 14.6606 19.6636V19.0792C14.6606 18.9798 14.621 18.8844 14.5507 18.8141C14.4804 18.7437 14.385 18.7042 14.2856 18.7042C14.1861 18.7042 14.0907 18.7437 14.0204 18.8141C13.9501 18.8844 13.9106 18.9798 13.9106 19.0792V19.6672C12.6625 19.5966 11.467 19.1413 10.4883 18.3637C10.4497 18.3331 10.4054 18.3105 10.3581 18.297C10.3107 18.2836 10.2612 18.2796 10.2123 18.2854C10.1634 18.2911 10.1161 18.3064 10.0731 18.3303C10.0301 18.3543 9.99223 18.3866 9.96169 18.4252C9.93116 18.4638 9.90852 18.508 9.89509 18.5554C9.88165 18.6028 9.87768 18.6523 9.88339 18.7012C9.88911 18.7501 9.90439 18.7974 9.92839 18.8404C9.95238 18.8834 9.9846 18.9213 10.0232 18.9518C11.3414 19.9944 12.9962 20.5173 14.6741 20.4214C16.352 20.3255 17.9365 19.6175 19.1273 18.4316C19.1328 18.4267 19.1399 18.425 19.1452 18.4197C19.1504 18.4144 19.1521 18.4073 19.157 18.4018Z"
          fill="currentColor"
        />
        <path
          d="M17.4857 10.3596C17.4509 10.3247 17.4095 10.2971 17.364 10.2782C17.3185 10.2594 17.2698 10.2497 17.2205 10.2497C17.1713 10.2497 17.1225 10.2594 17.077 10.2782C17.0315 10.2971 16.9902 10.3247 16.9554 10.3596L14.8534 12.4615C14.6785 12.3683 14.4836 12.3189 14.2853 12.3175C14.0396 12.3175 13.7995 12.3903 13.5952 12.5268C13.3909 12.6633 13.2316 12.8573 13.1376 13.0843C13.0435 13.3113 13.0189 13.5611 13.0668 13.8021C13.1147 14.043 13.233 14.2644 13.4068 14.4381C13.5805 14.6119 13.8018 14.7302 14.0428 14.7782C14.2838 14.8261 14.5336 14.8016 14.7606 14.7075C14.9876 14.6135 15.1816 14.4543 15.3181 14.25C15.4546 14.0458 15.5275 13.8056 15.5275 13.5599C15.5262 13.3617 15.4768 13.1668 15.3836 12.9919L17.4857 10.8898C17.5205 10.855 17.5481 10.8137 17.567 10.7682C17.5858 10.7227 17.5955 10.6739 17.5955 10.6247C17.5955 10.5755 17.5858 10.5267 17.567 10.4812C17.5481 10.4357 17.5205 10.3944 17.4857 10.3596ZM14.2853 14.0521C14.2044 14.0521 14.1246 14.0322 14.0532 13.9941C13.9817 13.956 13.9208 13.9008 13.8758 13.8335C13.8307 13.7662 13.803 13.6888 13.795 13.6082C13.7871 13.5276 13.7991 13.4463 13.8301 13.3715C13.861 13.2967 13.91 13.2307 13.9726 13.1793C14.0352 13.1279 14.1095 13.0927 14.1889 13.077C14.2683 13.0612 14.3504 13.0652 14.4279 13.0887C14.5054 13.1123 14.5759 13.1545 14.6332 13.2118C14.702 13.2806 14.7491 13.3685 14.7681 13.464C14.7871 13.5594 14.7773 13.6584 14.7401 13.7483C14.7028 13.8383 14.6397 13.9151 14.5588 13.9692C14.4779 14.0233 14.3827 14.0521 14.2853 14.0521Z"
          fill="currentColor"
        />
        <path
          d="M9.98473 7.43701H7.61719C7.51773 7.43701 7.42235 7.3975 7.35202 7.32718C7.2817 7.25685 7.24219 7.16147 7.24219 7.06201C7.24219 6.96256 7.2817 6.86717 7.35202 6.79685C7.42235 6.72652 7.51773 6.68701 7.61719 6.68701H9.98473C10.0842 6.68701 10.1796 6.72652 10.2499 6.79685C10.3202 6.86717 10.3597 6.96256 10.3597 7.06201C10.3597 7.16147 10.3202 7.25685 10.2499 7.32718C10.1796 7.3975 10.0842 7.43701 9.98473 7.43701Z"
          fill="currentColor"
        />
        <path
          d="M6.40526 7.43701H5.64648C5.54703 7.43701 5.45165 7.3975 5.38132 7.32718C5.31099 7.25685 5.27148 7.16147 5.27148 7.06201C5.27148 6.96256 5.31099 6.86717 5.38132 6.79685C5.45165 6.72652 5.54703 6.68701 5.64648 6.68701H6.40526C6.50472 6.68701 6.6001 6.72652 6.67043 6.79685C6.74075 6.86717 6.78026 6.96256 6.78026 7.06201C6.78026 7.16147 6.74075 7.25685 6.67043 7.32718C6.6001 7.3975 6.50472 7.43701 6.40526 7.43701Z"
          fill="currentColor"
        />
        <path
          d="M11.1417 9.90601H4.87109C4.77164 9.90601 4.67625 9.8665 4.60593 9.79617C4.5356 9.72584 4.49609 9.63046 4.49609 9.53101C4.49609 9.43155 4.5356 9.33617 4.60593 9.26584C4.67625 9.19551 4.77164 9.15601 4.87109 9.15601H11.1417C11.2412 9.15601 11.3366 9.19551 11.4069 9.26584C11.4772 9.33617 11.5167 9.43155 11.5167 9.53101C11.5167 9.63046 11.4772 9.72584 11.4069 9.79617C11.3366 9.8665 11.2412 9.90601 11.1417 9.90601Z"
          fill="currentColor"
        />
        <path
          d="M8.44092 12.375H1.88867C1.78922 12.375 1.69383 12.3355 1.62351 12.2652C1.55318 12.1948 1.51367 12.0995 1.51367 12C1.51367 11.9005 1.55318 11.8052 1.62351 11.7348C1.69383 11.6645 1.78922 11.625 1.88867 11.625H8.44092C8.54037 11.625 8.63575 11.6645 8.70608 11.7348C8.77641 11.8052 8.81592 11.9005 8.81592 12C8.81592 12.0995 8.77641 12.1948 8.70608 12.2652C8.63575 12.3355 8.54037 12.375 8.44092 12.375Z"
          fill="currentColor"
        />
        <path
          d="M10.3823 12.375H9.67773C9.57828 12.375 9.4829 12.3355 9.41257 12.2652C9.34224 12.1948 9.30273 12.0995 9.30273 12C9.30273 11.9005 9.34224 11.8052 9.41257 11.7348C9.4829 11.6645 9.57828 11.625 9.67773 11.625H10.3823C10.4818 11.625 10.5772 11.6645 10.6475 11.7348C10.7178 11.8052 10.7573 11.9005 10.7573 12C10.7573 12.0995 10.7178 12.1948 10.6475 12.2652C10.5772 12.3355 10.4818 12.375 10.3823 12.375Z"
          fill="currentColor"
        />
        <path
          d="M11.8284 14.844H6.27148C6.17203 14.844 6.07665 14.8045 6.00632 14.7342C5.93599 14.6638 5.89648 14.5685 5.89648 14.469C5.89648 14.3695 5.93599 14.2742 6.00632 14.2038C6.07665 14.1335 6.17203 14.094 6.27148 14.094H11.8284C11.9278 14.094 12.0232 14.1335 12.0935 14.2038C12.1639 14.2742 12.2034 14.3695 12.2034 14.469C12.2034 14.5685 12.1639 14.6638 12.0935 14.7342C12.0232 14.8045 11.9278 14.844 11.8284 14.844Z"
          fill="currentColor"
        />
        <path
          d="M4.69019 17.313H4.02148C3.92203 17.313 3.82665 17.2735 3.75632 17.2032C3.68599 17.1328 3.64648 17.0374 3.64648 16.938C3.64648 16.8385 3.68599 16.7431 3.75632 16.6728C3.82665 16.6025 3.92203 16.563 4.02148 16.563H4.69019C4.78964 16.563 4.88503 16.6025 4.95535 16.6728C5.02568 16.7431 5.06519 16.8385 5.06519 16.938C5.06519 17.0374 5.02568 17.1328 4.95535 17.2032C4.88503 17.2735 4.78964 17.313 4.69019 17.313Z"
          fill="currentColor"
        />
        <path
          d="M10.3821 17.313H5.88281C5.78336 17.313 5.68797 17.2735 5.61765 17.2032C5.54732 17.1328 5.50781 17.0374 5.50781 16.938C5.50781 16.8385 5.54732 16.7431 5.61765 16.6728C5.68797 16.6025 5.78336 16.563 5.88281 16.563H10.3821C10.4815 16.563 10.5769 16.6025 10.6472 16.6728C10.7176 16.7431 10.7571 16.8385 10.7571 16.938C10.7571 17.0374 10.7176 17.1328 10.6472 17.2032C10.5769 17.2735 10.4815 17.313 10.3821 17.313Z"
          fill="currentColor"
        />
      </svg>
    ),
    Months: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 22 24"
        fill="none"
      >
        <path
          d="M17.3288 11.7869H19.0029C19.3814 11.7869 19.6893 11.479 19.6893 11.1005V9.42642C19.6893 9.04795 19.3814 8.74003 19.0029 8.74003H17.3288C16.9504 8.74003 16.6424 9.04795 16.6424 9.42642V11.1005C16.6424 11.479 16.9504 11.7869 17.3288 11.7869ZM17.3456 9.44316H18.9862V11.0838H17.3456V9.44316ZM17.3288 16.24H19.0029C19.3814 16.24 19.6893 15.9321 19.6893 15.5536V13.8795C19.6893 13.5011 19.3814 13.1932 19.0029 13.1932H17.3288C16.9504 13.1932 16.6424 13.5011 16.6424 13.8795V15.5536C16.6424 15.9321 16.9504 16.24 17.3288 16.24ZM17.3456 13.8963H18.9862V15.5369H17.3456V13.8963ZM12.5515 11.7869H14.2256C14.6041 11.7869 14.912 11.479 14.912 11.1005V9.42642C14.912 9.04795 14.6041 8.74003 14.2256 8.74003H12.5515C12.173 8.74003 11.8651 9.04795 11.8651 9.42642V11.1005C11.8651 11.479 12.173 11.7869 12.5515 11.7869ZM12.5682 9.44316H14.2089V11.0838H12.5682V9.44316ZM4.67098 17.4375H2.99689C2.61842 17.4375 2.3105 17.7454 2.3105 18.1239V19.798C2.3105 20.1765 2.61842 20.4844 2.99689 20.4844H4.67098C5.04945 20.4844 5.35738 20.1765 5.35738 19.798V18.1239C5.35738 17.7454 5.04945 17.4375 4.67098 17.4375ZM4.65425 19.7812H3.01362V18.1406H4.65425V19.7812ZM4.67098 8.74003H2.99689C2.61842 8.74003 2.3105 9.04795 2.3105 9.42642V11.1005C2.3105 11.479 2.61842 11.7869 2.99689 11.7869H4.67098C5.04945 11.7869 5.35738 11.479 5.35738 11.1005V9.42642C5.35738 9.04791 5.04945 8.74003 4.67098 8.74003ZM4.65425 11.0838H3.01362V9.44316H4.65425V11.0838ZM12.5515 16.1356H14.2256C14.6041 16.1356 14.912 15.8277 14.912 15.4493V13.7752C14.912 13.3967 14.6041 13.0888 14.2256 13.0888H12.5515C12.173 13.0888 11.8651 13.3967 11.8651 13.7752V15.4493C11.8651 15.8277 12.173 16.1356 12.5515 16.1356ZM12.5682 13.7919H14.2089V15.4325H12.5682V13.7919ZM20.0385 1.60659H18.5354V1.06908C18.5354 0.479578 18.0558 0 17.4663 0H17.3049C16.7154 0 16.2358 0.479578 16.2358 1.06908V1.60659H5.76397V1.06908C5.76397 0.479578 5.28439 0 4.69489 0H4.53345C3.94395 0 3.46437 0.479578 3.46437 1.06908V1.60659H1.96133C0.990781 1.60659 0.201172 2.3962 0.201172 3.36675V22.2422C0.201172 23.2115 0.989703 24 1.95898 24H20.0409C21.0102 24 21.7987 23.2115 21.7987 22.2422V3.36675C21.7987 2.3962 21.0091 1.60659 20.0385 1.60659ZM16.939 1.06908C16.939 0.867281 17.1031 0.703125 17.3049 0.703125H17.4664C17.6682 0.703125 17.8323 0.867281 17.8323 1.06908V1.60659H16.939V1.06908ZM4.16755 1.06908C4.16755 0.867281 4.3317 0.703125 4.5335 0.703125H4.69494C4.89673 0.703125 5.06089 0.867281 5.06089 1.06908V1.60659H4.16759V1.06908H4.16755ZM21.0956 22.2422C21.0956 22.8238 20.6224 23.2969 20.0409 23.2969H1.95894C1.37736 23.2969 0.90425 22.8238 0.90425 22.2422V22.24C1.19881 22.4619 1.56495 22.5938 1.96133 22.5938H16.2152C16.6854 22.5938 17.1274 22.4107 17.4598 22.0782L21.0956 18.4425V22.2422ZM17.1011 21.4425C17.1287 21.3288 17.1437 21.2101 17.1437 21.088V18.7413C17.1437 18.2988 17.5037 17.9387 17.9463 17.9387H20.293C20.4151 17.9387 20.5337 17.9237 20.6475 17.8962L17.1011 21.4425ZM21.0956 6.63066H6.11553C5.92137 6.63066 5.76397 6.78806 5.76397 6.98222C5.76397 7.17637 5.92137 7.33378 6.11553 7.33378H21.0956V16.4331C21.0956 16.8756 20.7355 17.2357 20.293 17.2357H17.9463C17.116 17.2357 16.4405 17.9111 16.4405 18.7413V21.0881C16.4405 21.5306 16.0805 21.8907 15.638 21.8907H1.96133C1.37848 21.8907 0.904297 21.4165 0.904297 20.8336V7.33378H4.70928C4.90344 7.33378 5.06084 7.17637 5.06084 6.98222C5.06084 6.78806 4.90344 6.63066 4.70928 6.63066H0.90425V3.36675C0.90425 2.78391 1.37844 2.30972 1.96128 2.30972H3.46437V3.34341C3.46437 3.93291 3.94395 4.41248 4.53345 4.41248C4.72761 4.41248 4.88502 4.25508 4.88502 4.06092C4.88502 3.86677 4.72761 3.70936 4.53345 3.70936C4.33166 3.70936 4.1675 3.5452 4.1675 3.34341V2.30972H16.2358V3.34341C16.2358 3.93291 16.7154 4.41248 17.3049 4.41248C17.4991 4.41248 17.6565 4.25508 17.6565 4.06092C17.6565 3.86677 17.4991 3.70936 17.3049 3.70936C17.1031 3.70936 16.939 3.5452 16.939 3.34341V2.30972H20.0385C20.6214 2.30972 21.0956 2.78391 21.0956 3.36675V6.63066ZM4.67098 13.0888H2.99689C2.61842 13.0888 2.3105 13.3967 2.3105 13.7752V15.4493C2.3105 15.8277 2.61842 16.1356 2.99689 16.1356H4.67098C5.04945 16.1356 5.35738 15.8277 5.35738 15.4493V13.7752C5.35738 13.3966 5.04945 13.0888 4.67098 13.0888ZM4.65425 15.4325H3.01362V13.7919H4.65425V15.4325ZM7.7742 11.7869H9.4483C9.82677 11.7869 10.1347 11.479 10.1347 11.1005V9.42642C10.1347 9.04795 9.82677 8.74003 9.4483 8.74003H7.7742C7.39573 8.74003 7.08781 9.04795 7.08781 9.42642V11.1005C7.08781 11.479 7.39573 11.7869 7.7742 11.7869ZM7.79094 9.44316H9.43156V11.0838H7.79094V9.44316ZM12.5678 19.7812C12.5591 19.5948 12.4052 19.4464 12.2166 19.4464C12.0225 19.4464 11.8651 19.6038 11.8651 19.798C11.8651 20.1765 12.173 20.4844 12.5515 20.4844H14.2256C14.604 20.4844 14.912 20.1765 14.912 19.798V18.1239C14.912 17.7454 14.604 17.4375 14.2256 17.4375H12.5515C12.173 17.4375 11.8651 17.7454 11.8651 18.1239V18.6067C11.8651 18.8009 12.0225 18.9583 12.2166 18.9583C12.4108 18.9583 12.5682 18.8009 12.5682 18.6067V18.1406H14.2088V19.7812H12.5678ZM7.7742 16.1356H9.4483C9.82677 16.1356 10.1347 15.8277 10.1347 15.4493V13.7752C10.1347 13.3967 9.82677 13.0888 9.4483 13.0888H7.7742C7.39573 13.0888 7.08781 13.3967 7.08781 13.7752V15.4493C7.08781 15.8277 7.39573 16.1356 7.7742 16.1356ZM7.79094 13.7919H9.43156V15.4325H7.79094V13.7919ZM7.7742 20.4844H9.4483C9.82677 20.4844 10.1347 20.1765 10.1347 19.798V18.1239C10.1347 17.7454 9.82677 17.4375 9.4483 17.4375H7.7742C7.39573 17.4375 7.08781 17.7454 7.08781 18.1239V19.798C7.08781 20.1765 7.39573 20.4844 7.7742 20.4844ZM7.79094 18.1406H9.43156V19.7812H7.79094V18.1406Z"
          fill="currentColor"
        />
      </svg>
    ),
  };

// Helper function to categorize jobs


  const toggleAccordion = (category: string) => {
    setOpenAccordion(openAccordion === category ? null : category);
  };

  const handleJobSelect = (job: Career) => {
    setActiveJob(job);
    setIsFlipped(false);

    if (window.innerWidth < 768) {
      requestAnimationFrame(() => {
        document.getElementById("details-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };




  return (
    <section
      id="second-section"
      className="mx-auto container py-10 sm:py-15 lg:py-20"
    >
     

      <div className="bg-[var(--color-primary)] rounded-[20px] grid grid-cols-1 md:grid-cols-2 overflow-hidden relative">
        {/* LEFT – Job List with Accordion */}
        <div className="p-4 md:p-6 md:pt-4 lg:mt-1 flex flex-col gap-2  ">
          <h2 className="white-text text-center mb-6 md:mb-6">Open Roles</h2>



{/* 
           {categorizeJobs().performance.length > 0 && (
            <div className="border border-[var(--color-highlight)] rounded-[6px]  overflow-hidden">
              <button
                onClick={() => toggleAccordion("performance")}
                className="w-full px-4 py-3 flex justify-between items-center cursor-pointer  bg-transparent text-[var(--color-highlight)] hover:bg-[color-mix(in srgb, var(--color-highlight) 10%, transparent)] transition-all"
              >
                <span className="font-semibold body2">
                  Performance Marketing ({categorizeJobs().performance.length})
                </span>
                <svg
                  className={`w-5 h-5 transition-transform ${
                    openAccordion === "performance" ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {openAccordion === "performance" && (
                <div className="flex flex-col gap-2 p-3 pt-0">
                  {categorizeJobs().performance.map((job, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setActiveJob(job);
                        if (isFlipped) setIsFlipped(false);
                        if (window.innerWidth < 768) {
                          const rightSection =
                            document.getElementById("details-section");
                          if (rightSection) {
                            rightSection.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                          }
                        }
                      }}
                      className={`relative text-left body2 px-4 py-2 sm:py-3 cursor-pointer rounded-[6px] transition-all duration-200 flex items-start gap-3
                ${
                  activeJob?.title === job.title
                    ? "bg-[var(--color-highlight)] text-[var(--color-primary)]"
                    : "text-[var(--color-highlight)] hover:bg-[color-mix(in srgb, var(--color-highlight) 10%, transparent)]"
                }`}
                    >
                      <span className="flex-shrink-0 font-semibold">
                        {i + 1}.
                      </span>
                      <div className="flex-1 pr-16 whitespace-normal leading-snug break-words">
                        {job.title}
                      </div>
                      {job.tag && (
                        <span
                          className={`absolute top-1/2 -translate-y-1/2 right-3 text-[10px] lg:text-xs px-1.5 lg:px-3 lg:py-1 py-0 rounded-md font-medium transition-colors duration-200 whitespace-nowrap
                  ${
                    activeJob?.title === job.title
                      ? "bg-black text-yellow-400"
                      : "bg-[var(--color-highlight)] text-black"
                  }`}
                        >
                          {job.tag}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )} */}


         

         {groupedCareers.map((category) => {
  if (category.jobs.length === 0) return null;

  return (
    <div
      key={category.id}
      className="mb-1"
    >
      <div className="border border-[var(--color-highlight)] rounded-[6px] overflow-hidden">

        {/* HEADER */}
        <button
          onClick={() =>
            setOpenAccordion(
              openAccordion === category.id
                ? null
                : category.id
            )
          }
          className="
            w-full
            px-4
            py-4
            flex
            justify-between
            items-center
            cursor-pointer
            bg-transparent
            text-[var(--color-highlight)]
            hover:bg-[color-mix(in_srgb,var(--color-highlight)_10%,transparent)]
            transition-all
          "
        >
          <span className="font-semibold body2">
            {category.name} ({category.jobs.length})
          </span>

          <svg
            className={`w-5 h-5 transition-transform duration-300 ${
              openAccordion === category.id
                ? "rotate-180"
                : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* CONTENT */}
        {openAccordion === category.id && (
          <div className="flex flex-col px-3 pb-3 pt-0 space-y-2">

            {category.jobs.map((job, index) => (
              <button
                key={job.id}
                onClick={() => {
                  handleJobSelect(job);
                }}
                className={`
                  relative
                  text-left
                  body2
                  px-4
                  py-3
                  cursor-pointer
                  rounded-[6px]
                  transition-all
                  duration-200
                  flex
                  items-center
                  gap-3
                  ${
                    activeJob?.title === job.title
                      ? "bg-[var(--color-highlight)] text-[var(--color-primary)]"
                      : "text-[var(--color-highlight)] hover:bg-[color-mix(in_srgb,var(--color-highlight)_10%,transparent)]"
                  }
                `}
              >

                {/* NUMBER */}
                <span className="flex-shrink-0 font-semibold">
                  {index + 1}.
                </span>

                {/* TITLE */}
                <div className="flex-1 pr-16 whitespace-normal leading-snug break-words">
                  {job.title}
                </div>

                {/* TAG */}
                {job.tag && (
                  <span
                    className={`
                      absolute
                      top-1/2
                      -translate-y-1/2
                      right-3
                      text-[10px]
                      lg:text-xs
                      px-1.5
                      lg:px-3
                      lg:py-1
                      py-0
                      rounded-md
                      font-medium
                      transition-colors
                      duration-200
                      whitespace-nowrap
                      ${
                        activeJob?.title === job.title
                          ? "bg-black text-yellow-400"
                          : "bg-[var(--color-highlight)] text-black"
                      }
                    `}
                  >
                    {job.tag}
                  </span>
                )}

              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
})}
        </div>

        {/* RIGHT – Details */}
        <div
          id="details-section"
          className="p-3 md:p-4 md:pr-8 white-text flex flex-col relative rounded-[6px]"
        >
          <h2  id="froms"
            className="
    white-text
    text-center
   mb-6 md:mb-6 
  "
          >
             {isFlipped ? "Apply Here" : " Details"}
        
          </h2>

          {/* Job Details / Flip Card */}
          <div className="relative perspective pr-0 sm:pr-3 lg:mt-3 mt-0 ">
            <div
              className={`relative w-full duration-700 transform-style-preserve-3d ${
                isFlipped ? "rotate-y-180" : ""
              }`}
              style={{ minHeight: isFlipped ? "auto" : "600px" }}
            >
              <div
                className={`${
                  isFlipped ? "hidden" : "block"
                } backface-hidden border border-[var(--color-highlight)] rounded-[6px] px-3 sm:px-4 py-4 flex flex-col  min-h-[600px]`}
              >

                
                {activeJob && (
                  <h5 className="white-text text-md md:text-md mb-4 pb-3 border-b border-[var(--color-highlight)]">
                    {activeJob.title}
                  </h5>
                )}
                <div className="whitespace-pre-line white-text text-sm md:text-base leading-normal pr-1 sm:pr-2 job-description">
                  {activeJob ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: renderEditorJsHTML(activeJob.details),
                      }}
                    />
                  ) : (
                    <p>Loading job description...</p>
                  )}
                </div>
               <div className="flex justify-center py-3">
  {!isFlipped && (
    <div className="flex justify-center py-2 ">
      <ContactButton
        text="Apply Now"
        type="button"
        className="white-text cursor-pointer"
        onClick={() => {
          // Flip the card
          setIsFlipped(true);

          // Delay scrolling slightly to wait for flip animation
          setTimeout(() => {
            const target = document.getElementById("froms");
            if (target) {
              // Scroll to top of viewport
              const topPos = target.getBoundingClientRect().top + window.pageYOffset;
              window.scrollTo({
                top: topPos,
                behavior: "smooth",
              });
            }
          }, 300); // adjust delay according to your flip animation duration
        }}
      />
    </div>
  )}
</div>



              </div>
              {/* FRONT */}

              {/* BACK – Ticket Form */}
              <div
                className={`${
                  !isFlipped ? "hidden" : "block"
                } backface-hidden rotate-y-180  border border-[var(--color-highlight)] rounded-[6px] px-3 sm:px-4 py-4  `}
              >

    <div  className="bg-[#1D1D1D] rounded-xl relative overflow-hidden h-auto">

      <form onSubmit={handleSubmit} className="relative ">

        <button
          type="button"
          onClick={() => setIsFlipped(false)}
          className="mb-6 text-[var(--color-highlight)] underline cursor-pointer"
        >
          ← View Job Description
        </button>

        <div className="mb-5">
            <h4 className="text-left text-lg white-text mb-5">
                 1. Tell Us about you 
                  </h4>
         

        <div className="mb-10" >
                    {/* <label className="block mb-2 white-text capitalize body3">
                      Your Ticket Name
                    </label> */}

                    <div
                      className={`flex items-start border-b  ${
                        errors.ticketName
                          ? "border-red-500"
                          : "border-[var(--color-highlight)]"
                      }`}
                    >
                      <span className="mr-2">{svgs.ticketName}</span>
                      <textarea
                        name="ticketName"
                        placeholder="Full Name"
                        value={inputValues.ticketName}
                        onChange={handleChange}
                        onFocus={() => handleFocus("ticketName")}
                        onBlur={handleBlur}
                        rows={1}
                        className="w-full bg-transparent resize-none 
                 white-text placeholder-gray-400 
                 focus:outline-none small-placeholder
                 leading-tight py-1"
                      />
                    </div>

                    {errors.ticketName && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.ticketName}
                      </p>
                    )}
                  </div>

    {/* Email */}
   <div>
                   

                    <div
                      className={`flex items-start border-b  ${
                        errors.email
                          ? "border-red-500"
                          : "border-[var(--color-highlight)]"
                      }`}
                    >
                      <span className="mr-2">{svgs.email}</span>
                      <textarea
                        // @ts-expect-error - textarea doesn't have type attribute but works fine
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={inputValues.email}
                        onChange={handleChange}
                        onFocus={() => handleFocus("email")}
                        onBlur={handleBlur}
                        rows={1}
                        className="w-full bg-transparent resize-none 
                 white-text placeholder-gray-400 
                 focus:outline-none small-placeholder
                 leading-tight py-1"
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>



        </div>

        <div className="mb-5">
          <h4 className="text-left text-lg white-text mb-5">2. Where we can contact you</h4>

          <div className="mb-10" >
                    {/* <label className="block mb-1 white-text capitalize body3">
                      Your Local Train Hotline
                    </label> */}

                    <div
                      className={`flex items-start border-b ${
                        errors.phone
                          ? "border-red-500"
                          : "border-[var(--color-highlight)]"
                      }`}
                    >
                      <span className="mr-2">{svgs.phone}</span>
                      <textarea
                        // @ts-expect-error - textarea doesn't have type attribute but works fine
                        type="tel"
                        placeholder="Phone Number"
                        name="phone"
                        value={inputValues.phone}
                        onChange={handleChange}
                        onFocus={() => handleFocus("phone")}
                        onBlur={handleBlur}
                        rows={1}
                        className="w-full bg-transparent resize-none 
                 white-text placeholder-gray-400 
                 focus:outline-none small-placeholder
                 leading-tight py-1"
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>


          <div>
                    {/* <label className="block mb-1 white-text capitalize body3">
                      Show Your Travel Card (CV)
                    </label> */}
                    <div
                      className={`flex items-center border-b ${
                        errors.cv
                          ? "border-red-500"
                          : "border-[var(--color-highlight)]"
                      } pb-2`}
                    >
                      <span className="mr-2">{svgs.cv}</span>
                      <div className="flex-1 relative">
  <input
    type="file"
    name="cv"
    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
    onChange={handleFileChange}
    onFocus={() => handleFocus("cv")}
    onBlur={handleBlur}
    className="
      absolute inset-0 opacity-0 cursor-pointer z-10
    "
  />

  {/* Fake input UI */}
  <div
    className="
      flex items-center gap-3
      text-xs text-gray-400
    "
  >
    <span
      className="
        bg-[var(--color-highlight)]
        text-black px-4 py-1 rounded-full text-sm
      "
    >
      Choose File
    </span>

    <span>
      {cvFileName ? cvFileName : "Upload Your CV ( PDF, DOC )"}
    </span>
  </div>

  {cvFileName && (
    <p className="text-xs text-green-500 mt-1">
      ✓ {cvFileName}
    </p>
  )}
</div>

                    </div>
                    {errors.cv && (
                      <p className="text-red-500 text-xs mt-1">{errors.cv}</p>
                    )}
                  </div>
        </div>

        <div className="mb-5">
        <h4 className="text-left text-lg white-text mb-5">3. Availability</h4>

          <div className="flex w-full gap-3 mb-10">
            {["immediate", "0-2 Months"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSelected(opt)}
               className={`border px-4 py-3 rounded-md flex-1 text-center ${
  selected === opt
    ? "bg-[var(--color-highlight)] text-black"
    : "text-white border-[var(--color-highlight)]"
}`}

              >
                {opt === "immediate" ? "Immediate" : "0–2 Months"}
              </button>
            ))}
          </div>

         <div>
                    {/* <label className="block mb-1 white-text capitalize body3">
                      Show Your Window View Work
                    </label> */}

                    <div
                      className={`flex items-start border-b ${
                        errors.portfolio
                          ? "border-red-500"
                          : "border-[var(--color-highlight)]"
                      }`}
                    >
                      <span className="mr-2">{svgs.portfolio}</span>
                      <textarea
                        // @ts-expect-error - textarea doesn't have type attribute but works fine
                        type="url"
                        name="portfolio" // ✅ must match state key exactly
                        placeholder="Portfolio Link (Optional)"
                        value={inputValues.portfolio}
                        onChange={handleChange}
                        onFocus={() => handleFocus("portfolio")}
                        onBlur={handleBlur}
                        rows={1}
                        className="w-full bg-transparent resize-none 
                 white-text placeholder-gray-400 
                 focus:outline-none small-placeholder
                 leading-tight py-1"
                      />
                    </div>
                    {errors.portfolio && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.portfolio}
                      </p>
                    )}
                  </div>


                   <div>
                    {/* <label className="block mb-1 white-text capitalize body3">
                      Convince Us Like A TT Checking Tickets
                    </label> */}
                    <div
                      className={`flex items-start border-b mt-8 ${
                        errors.message
                          ? "border-red-500"
                          : "border-[var(--color-highlight)]"
                      }`}
                    >
                      <span className="mr-2">{svgs.message}</span>
                      <textarea
                        placeholder="Why Should We Hire You?"
                        name="message"
                        rows={1}
                        className="w-full bg-transparent 
                        white-text placeholder-gray-400
                        focus:outline-none focus:border-b-[var(--color-highlight)] small-placeholder"
                        value={inputValues.message}
                        onChange={handleChange}
                        onFocus={() => handleFocus("message")}
                        onBlur={handleBlur}
                      ></textarea>
                    </div>
                    {errors.message && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.message}
                      </p>
                    )}
                  </div>
        </div>

    
      



        {isPerformanceMarketingJob(activeJob) && (
          <PerformanceMarketingQuestions
            value={pmAnswers}
            onChange={setPmAnswers}
            errors={pmErrors}
            onClearError={(field) =>
              setPmErrors((prev) => ({ ...prev, [field]: "" }))
            }
            heading={<h4 className="text-left text-lg white-text mb-5">4. Your Experience</h4>}
          />
        )}

        {/* NAV */}
{/* NAV – hidden on thank you */}
{submitStatus !== "success" && (
  <div className="relative bottom-0 right-0 left-0 flex justify-end items-center pt-6 ">


  <div>
    <Button
      text="Apply Now"
      type="submit"
      disabled={isSubmitting}
      className="white-text cursor-pointer"
    />
  </div>







  </div>
)}


      </form>

      {/* <div className="absolute right-0 top-0 w-2 h-full bg-[var(--color-highlight)]" /> */}
    </div>


              </div>
            </div>
          </div>

          {/* Yellow strip stays fixed on the right */}
          {/* <div className="hidden md:block absolute top-0 right-0 h-full w-2 sm:w-3 md:w-7 bg-[var(--color-highlight)]"></div> */}
          <div className="hidden md:block absolute right-0 top-0 h-full w-3 sm:w-5 md:w-5  candy-border"></div>
        </div>
      </div>
    </section>
  );
};

export default SecondSection;
