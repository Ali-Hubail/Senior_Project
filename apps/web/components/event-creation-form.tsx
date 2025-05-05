"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarIcon, MapPinIcon, Upload, FileText, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Calendar } from "@repo/ui/components/calendar";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@repo/ui/components/form";

import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@repo/ui/components/popover";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { EventMetrics } from "./event-metrics";
import { useUploadThing } from "@/lib/uploadthing";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/trpc/client";
import { useToast } from "@repo/ui/hooks/use-toast";
import LoadingButton from "./loading-button";

const formSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }),
  location: z.string().min(2, { message: "Location is required." }),
  seats: z.coerce
    .number()
    .min(1, { message: "Number of seats must be at least 1." }),
  status: z.string({ required_error: "Please select an event status." }),
  date: z.date({ required_error: "Event date is required." }),
  budget: z.coerce
    .number()
    .min(0, { message: "Budget must be a positive number." }),
  description: z
    .string()
    .min(10, { message: "Description must be at least 10 characters." }),
  imageUrl: z.string().optional(),
  imageFile: z
    .any()
    .optional()
    .refine((file) => file instanceof File, {
      message: "Invalid file type.",
    }),
});

export default function EventCreationForm() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      location: "",
      seats: 200,
      status: "Open",
      date: new Date(),
      budget: 30000,
      description: "",
      imageUrl: "",
      imageFile: undefined,
    },
  });

  const [fileName, setFileName] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>("");

  const { startUpload } = useUploadThing("invoiceUploader", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        console.log("File uploaded successfully:", res[0].ufsUrl);
        form.setValue("imageUrl", res[0].ufsUrl);
        setUploadError("");
      }
      setIsUploading(false);
    },
    onUploadError: (error: Error) => {
      console.error("Error uploading:", error);
      setUploadError(error.message || "Error uploading file");
      setIsUploading(false);
    },
  });

  const { mutate } = api.events.createEvent.useMutation({
    onSuccess: () => {
      toast({
        title: "Event has been created successfully",
        description: "Event has been created successfully",
        variant: "default",
      });

      form.reset();
      setFileName("");
    },
    onError: (error) => {
      console.error("Error creating event:", error);
      toast({
        title: "Event Rejected",
        description: "Try Again Later",
        variant: "default",
      });
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFileName(file.name);
    form.setValue("imageFile", file);

    try {
      await startUpload([file]);
    } catch (error) {
      console.error("Upload error:", error);
      setUploadError("Failed to upload file");
      setIsUploading(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Make sure we have an image URL before submitting
    if (!values.imageUrl && values.imageFile) {
      setIsUploading(true);
      try {
        await startUpload([values.imageFile]);
        // The URL will be set by the onClientUploadComplete callback
        // Wait a moment for the URL to be set
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        console.error("Failed to upload image before form submission:", error);
        setUploadError("Failed to upload image. Please try again.");
        setIsUploading(false);
        return;
      }
    }

    mutate({
      title: values.title,
      description: values.description,
      eventDate: values.date,
      location: values.location,
      capacity: values.seats,
      image: values.imageUrl || "",
    });
  }

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle>Event Image</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="imageFile"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="border border-dashed rounded p-4 relative">
                        {form.getValues("imageUrl") ? (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <FileText size={20} className="text-blue-500" />
                              <span className="truncate max-w-xs">
                                {fileName}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                form.setValue("imageUrl", "");
                                form.setValue("imageFile", null as any);
                                setFileName("");
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            {isUploading ? (
                              <div className="flex items-center gap-2">
                                <div className="animate-spin text-[#14AE5C]">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                  </svg>
                                </div>
                                <span>Uploading...</span>
                              </div>
                            ) : (
                              <>
                                <Upload
                                  size={24}
                                  className="text-gray-400 mb-2"
                                />
                                <p className="text-sm text-gray-500">
                                  Click or drag to upload
                                </p>
                              </>
                            )}
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          disabled={isUploading}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Upload an image for your event. Max size: 4MB.
                    </FormDescription>
                    <FormMessage />
                    {uploadError && (
                      <p className="text-sm text-red-500 mt-2">{uploadError}</p>
                    )}
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Event Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Competitive Programming Challenge"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPinIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                          <Input
                            className="pl-10"
                            placeholder="Building 821 - Room 206"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="seats"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Seats</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="200"
                          {...field}
                          onChange={(e) =>
                            field.onChange(e.target.valueAsNumber || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Open">Open</SelectItem>
                          <SelectItem value="Closed">Closed</SelectItem>
                          <SelectItem value="Draft">Draft</SelectItem>
                          <SelectItem value="Cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground",
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="30000"
                          {...field}
                          onChange={(e) =>
                            field.onChange(e.target.valueAsNumber || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle>Event Description</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Join us for an exhilarating Competitive Programming Challenge! Test your coding skills solving complex problems under pressure. Whether you're a seasoned coder or a beginner, this event is perfect for you. Compete solo or in teams, tackle real-world challenges."
                        className="min-h-32"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a detailed description of your event.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* <EventMetrics /> */}

          <LoadingButton
            pending={form.formState.isSubmitting}
            className="w-full bg-[#14AE5C] hover:bg-[#34A853]"
          >
            Create Event
          </LoadingButton>
        </form>
      </Form>
    </div>
  );
}
