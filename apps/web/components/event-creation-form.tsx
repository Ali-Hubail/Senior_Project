"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarIcon, MapPinIcon } from "lucide-react";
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
import { UploadButton } from "@/components/upload-button";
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

  const [error, setError] = useState<string | null>(null);
  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        console.log("File uploaded successfully:", res[0].ufsUrl);
        form.setValue("imageUrl", res[0].ufsUrl);
      }

      setError(null);
    },
    onUploadError: (error: Error) => {
      console.error("Error uploading:", error);

      setError(error.message || "Error uploading file");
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
  async function onSubmit(values: z.infer<typeof formSchema>) {
    //API EndPoint
    await startUpload([values.imageFile]);
    mutate({
      title: values.title,
      description: values.description,
      eventDate: values.date,
      location: values.location,
      capacity: values.seats,
      image: values.imageUrl,
    });

    // Here you would typically send the data to your API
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
                      <UploadButton
                        value={field.value}
                        isUploading={isUploading}
                        setValue={(file) => {
                          if (file) {
                            field.onChange(file);
                          } else {
                            field.onChange("");
                          }
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Upload an image for your event. Max size: 4MB.
                    </FormDescription>
                    <FormMessage />
                    {error && (
                      <p className="text-sm text-red-500 mt-2">{error}</p>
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
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "pl-3 text-left font-normal",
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

          <EventMetrics />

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
